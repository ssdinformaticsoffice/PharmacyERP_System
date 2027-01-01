import Pharmacy from "../../modules/pharmacy.model.js";
import Subscription from "../../modules/subscription.model.js";
import Admin from "../../modules/admin.model.js";
import Sale from "../../modules/sale.model.js";
import Medicine from "../../modules/medicine.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const escapeRegex = (v = "") => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getAllPharmacies = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search?.trim()) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
    filter.$or = [{ name: regex }, { email: regex }, { subdomain: regex }, { ownerName: regex }, { city: regex }];
  }
  if (req.query.plan) {
    const subs = await Subscription.find({ plan: req.query.plan }).select("pharmacyId");
    filter._id = { $in: subs.map((s) => s.pharmacyId) };
  }

  const pharmacies = await Pharmacy.find(filter).populate("subscription").sort({ createdAt: -1 });
  return res.status(200).json({ success: true, count: pharmacies.length, data: pharmacies });
};

export const getPharmacyById = async (req, res) => {
  const pharmacy = await Pharmacy.findById(req.params.id).populate("subscription");
  if (!pharmacy) return res.status(404).json({ success: false, message: "Pharmacy not found" });

  const [admin, medicineCount, saleCount] = await Promise.all([
    Admin.findOne({ pharmacyId: pharmacy._id }).select("-password"),
    Medicine.countDocuments({ pharmacyId: pharmacy._id }),
    Sale.countDocuments({ pharmacyId: pharmacy._id }),
  ]);

  return res.status(200).json({ success: true, data: { pharmacy, admin, stats: { medicineCount, saleCount } } });
};

export const updatePharmacyStatus = async (req, res) => {
  const { status } = req.body;
  if (!["active", "suspended", "expired", "pending_payment", "draft"].includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status" });
  }

  const pharmacy = await Pharmacy.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!pharmacy) return res.status(404).json({ success: false, message: "Pharmacy not found" });

  await logSuperAdminAction(req, {
    action: `Updated pharmacy status to ${status}`,
    target: pharmacy.name,
    severity: status === "suspended" ? "Warning" : "Info",
    meta: { pharmacyId: pharmacy._id, status },
  });

  return res.status(200).json({ success: true, message: `Pharmacy status updated to ${status}`, data: pharmacy });
};


