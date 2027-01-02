import bcrypt from "bcryptjs";
import Pharmacy from "../../modules/pharmacy.model.js";
import Subscription from "../../modules/subscription.model.js";
import Admin from "../../modules/admin.model.js";
import Sale from "../../modules/sale.model.js";
import Category from "../../modules/category.model.js";
import Customer from "../../modules/customer.model.js";
import Supplier from "../../modules/supplier.model.js";
import Purchase from "../../modules/purchase.model.js";
import Invoice from "../../modules/invoice.model.js";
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

  const pharmacy = await Pharmacy.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after', runValidators: true });
  if (!pharmacy) return res.status(404).json({ success: false, message: "Pharmacy not found" });

  await logSuperAdminAction(req, {
    action: `Updated pharmacy status to ${status}`,
    target: pharmacy.name,
    severity: status === "suspended" ? "Warning" : "Info",
    meta: { pharmacyId: pharmacy._id, status },
  });

  return res.status(200).json({ success: true, message: `Pharmacy status updated to ${status}`, data: pharmacy });
};

const UI_PLAN_TO_KEY = { Starter: "free_trial", Growth: "monthly", Enterprise: "yearly" };
const PLAN_AMOUNTS = { free_trial: 79, monthly: 199, yearly: 499 };
const PLAN_DAYS = { free_trial: 14, monthly: 30, yearly: 365 };
const UI_STATUS_TO_DB = { Active: "active", Pending: "pending_payment", Suspended: "suspended", Expired: "expired", Draft: "draft" };

export const createPharmacyTenant = async (req, res) => {
  const { name, owner, email, phone, city, plan, branches, status } = req.body;
  if (!name || !owner || !email) {
    return res.status(400).json({ success: false, message: "name, owner and email are required" });
  }

  const cleanName = String(name).trim();
  const cleanEmail = String(email).toLowerCase().trim();
  const cleanOwner = String(owner).trim();
  const cleanPhone = String(phone || "+1 (555) 234-5678").trim();
  const baseSlug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "pharmacy";
  const subdomain = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const existing = await Pharmacy.findOne({ $or: [{ email: cleanEmail }, { phone: cleanPhone }] });
  if (existing) return res.status(409).json({ success: false, message: "A pharmacy with this email or phone already exists" });

  const planKey = UI_PLAN_TO_KEY[plan] || "monthly";
  const dbStatus = UI_STATUS_TO_DB[status] || "active";
  const amount = PLAN_AMOUNTS[planKey];
  const days = PLAN_DAYS[planKey];
  const tempPassword = process.env.SUPER_ADMIN_TEMP_PASSWORD || "Pharmora@123";

  const pharmacy = await Pharmacy.create({
    name: cleanName,
    ownerName: cleanOwner,
    email: cleanEmail,
    phone: cleanPhone,
    subdomain,
    city: String(city || "New York, NY").trim(),
    state: "NA",
    drugLicense: "ADMIN-CREATED",
    address: "",
    isRegistrationComplete: true,
    registrationStep: 3,
    status: dbStatus,
  });

  const [admin, subscription] = await Promise.all([
    Admin.create({
      pharmacyId: pharmacy._id,
      name: cleanOwner,
      email: cleanEmail,
      phone: cleanPhone,
      password: await bcrypt.hash(tempPassword, 12),
      role: "admin",
      isActive: true,
    }),
    Subscription.create({
      pharmacyId: pharmacy._id,
      plan: planKey,
      amount,
      currency: "INR",
      startDate: new Date(),
      endDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
      status: dbStatus === "active" ? "active" : "pending",
      paymentStatus: dbStatus === "active" ? "verified" : "pending",
      paymentId: `PAY-${pharmacy._id.toString().slice(-6).toUpperCase()}`,
      paymentGateway: "SuperAdmin",
      verifiedAt: dbStatus === "active" ? new Date() : undefined,
    }),
  ]);

  pharmacy.adminAccount = admin._id;
  pharmacy.subscription = subscription._id;
  await pharmacy.save();

  await logSuperAdminAction(req, {
    action: "Created pharmacy tenant",
    target: cleanName,
    severity: "Success",
    meta: { pharmacyId: pharmacy._id, plan: planKey },
  });

  return res.status(201).json({ success: true, message: "Pharmacy tenant created", data: { ...pharmacy.toObject(), subscription, branches: Number(branches) || 1 } });
};



export const deletePharmacy = async (req, res) => {
  const pharmacy = await Pharmacy.findById(req.params.id);
  if (!pharmacy) return res.status(404).json({ success: false, message: "Pharmacy not found" });

  const pharmacyId = pharmacy._id;
  await Promise.all([
    Admin.deleteMany({ pharmacyId }),
    Subscription.deleteMany({ pharmacyId }),
    Medicine.deleteMany({ pharmacyId }),
    Sale.deleteMany({ pharmacyId }),
    Category.deleteMany({ pharmacyId }),
    Customer.deleteMany({ pharmacyId }),
    Supplier.deleteMany({ pharmacyId }),
    Purchase.deleteMany({ pharmacyId }),
    Invoice.deleteMany({ pharmacyId }),
  ]);
  await Pharmacy.findByIdAndDelete(pharmacyId);

  await logSuperAdminAction(req, {
    action: "Deleted pharmacy tenant",
    target: pharmacy.name,
    severity: "Warning",
    meta: { pharmacyId },
  });

  return res.status(200).json({ success: true, message: "Pharmacy tenant deleted" });
};
