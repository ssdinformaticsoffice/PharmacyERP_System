import Admin from "../../modules/admin.model.js";
import Pharmacy from "../../modules/pharmacy.model.js";

const escapeRegex = (v = "") => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getAllAdmins = async (req, res) => {
  const filter = {};
  if (req.query.search?.trim()) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  if (req.query.isActive === "true") filter.isActive = true;
  if (req.query.isActive === "false") filter.isActive = false;

  const admins = await Admin.find(filter).select("-password").populate("pharmacyId", "name subdomain status").sort({ createdAt: -1 });
  return res.status(200).json({ success: true, count: admins.length, data: admins });
};

export const getAdminById = async (req, res) => {
  const admin = await Admin.findById(req.params.id).select("-password").populate("pharmacyId", "name subdomain status email phone");
  if (!admin) return res.status(404).json({ success: false, message: "Admin not found" });
  return res.status(200).json({ success: true, data: admin });
};

export const updateAdminStatus = async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== "boolean") {
    return res.status(400).json({ success: false, message: "isActive must be boolean" });
  }
  const admin = await Admin.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select("-password");
  if (!admin) return res.status(404).json({ success: false, message: "Admin not found" });
  return res.status(200).json({ success: true, message: "Admin status updated", data: admin });
};

export const getPlatformUsersSummary = async (req, res) => {
  const [totalAdmins, activeAdmins, totalPharmacies] = await Promise.all([
    Admin.countDocuments(),
    Admin.countDocuments({ isActive: true }),
    Pharmacy.countDocuments(),
  ]);
  return res.status(200).json({ success: true, data: { totalAdmins, activeAdmins, totalPharmacies } });
};


