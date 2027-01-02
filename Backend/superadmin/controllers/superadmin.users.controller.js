import bcrypt from "bcryptjs";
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
  const admin = await Admin.findByIdAndUpdate(req.params.id, { isActive }, { returnDocument: 'after' }).select("-password");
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

export const invitePlatformUser = async (req, res) => {
  const { name, email, role, tenant } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: "name and email are required" });
  }

  const cleanEmail = String(email).toLowerCase().trim();
  const existing = await Admin.findOne({ email: cleanEmail });
  if (existing) return res.status(409).json({ success: false, message: "A user with this email already exists" });

  let pharmacy = tenant ? await Pharmacy.findOne({ name: tenant }) : null;
  if (!pharmacy) pharmacy = await Pharmacy.findOne().sort({ createdAt: 1 });
  if (!pharmacy) {
    return res.status(400).json({ success: false, message: "Create a pharmacy tenant before inviting users" });
  }

  const tempPassword = process.env.SUPER_ADMIN_TEMP_PASSWORD || "Pharmora@123";
  const admin = await Admin.create({
    pharmacyId: pharmacy._id,
    name: String(name).trim(),
    email: cleanEmail,
    phone: "",
    password: await bcrypt.hash(tempPassword, 12),
    role: "admin",
    isActive: false,
  });

  return res.status(201).json({
    success: true,
    message: "Invitation created",
    data: { ...admin.toObject(), pharmacyId: { _id: pharmacy._id, name: pharmacy.name, subdomain: pharmacy.subdomain, status: pharmacy.status }, invitedRole: role || "Pharmacist" },
  });
};


