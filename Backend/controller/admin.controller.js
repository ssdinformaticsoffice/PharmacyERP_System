import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../modules/admin.model.js";
import Pharmacy from "../modules/pharmacy.model.js";
import Medicine from "../modules/medicine.model.js";
import Category from "../modules/category.model.js";
import Customer from "../modules/customer.model.js";
import Supplier from "../modules/supplier.model.js";
import Purchase from "../modules/purchase.model.js";
import Sale from "../modules/sale.model.js";
import Invoice from "../modules/invoice.model.js";
import { generateToken } from "../utils/generateToken.js";
import { syncSubscriptionStatus } from "../middlewares/subscription.middleware.js";

const monthKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const monthLabel = (date) => new Date(date).toLocaleString("en-US", { month: "short" });

const lastNMonths = (n) => {
  const now = new Date();
  const months = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: monthKey(d), label: monthLabel(d), year: d.getFullYear(), month: d.getMonth() });
  }
  return months;
};

const nextMonthKey = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return monthKey(d);
};

const formatPharmacyAddress = (pharmacy) => {
  const address = String(pharmacy.address || "").trim();
  const city = String(pharmacy.city || "").trim();
  const state = String(pharmacy.state || "").trim();
  const suffix = [city, state].filter(Boolean).join(", ");
  if (!address) return suffix;
  if (suffix && address.toLowerCase().endsWith(suffix.toLowerCase())) return address;
  return [address, city, state].filter(Boolean).join(", ");
};

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select("+password");

  if (!admin || !admin.isActive) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, admin.password);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const pharmacy = await Pharmacy.findById(admin.pharmacyId);
  if (!pharmacy || !pharmacy.isRegistrationComplete) {
    return res.status(403).json({
      success: false,
      message: "Pharmacy account is not active",
    });
  }

  const { isActive, subscription } = await syncSubscriptionStatus(pharmacy._id);

  if (pharmacy.status === "suspended") {
    return res.status(403).json({
      success: false,
      message: "Your pharmacy account has been suspended",
    });
  }

  if (!isActive) {
    admin.lastLogin = new Date();
    await admin.save();
    const token = generateToken(
      { id: admin._id, role: admin.role, pharmacyId: pharmacy._id },
      "7d"
    );
    return res.status(200).json({
      success: true,
      requiresPlanSelection: true,
      message: "Your subscription has expired. Please choose a plan to continue.",
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role, avatar: admin.avatar || "" },
      pharmacy: { id: pharmacy._id, name: pharmacy.name, subdomain: pharmacy.subdomain, status: pharmacy.status },
      subscription: subscription ? { plan: subscription.plan, status: subscription.status, endDate: subscription.endDate } : null,
    });
  }

  admin.lastLogin = new Date();
  await admin.save();

  const token = generateToken(
    { id: admin._id, role: admin.role, pharmacyId: pharmacy._id },
    "7d"
  );

  return res.status(200).json({
    success: true,
    message: "Admin login successful",
    token,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatar: admin.avatar || "",
    },
    pharmacy: {
      id: pharmacy._id,
      name: pharmacy.name,
      subdomain: pharmacy.subdomain,
      status: pharmacy.status,
    },
  });
};

export const getAdminProfile = async (req, res) => {
  const { subscription, isActive } = await syncSubscriptionStatus(req.pharmacyId);

  return res.status(200).json({
    success: true,
    admin: req.admin,
    pharmacy: req.pharmacy,
    subscription: {
      plan: subscription?.plan,
      status: subscription?.status,
      amount: subscription?.amount,
      startDate: subscription?.startDate,
      endDate: subscription?.endDate,
      isActive,
      daysRemaining: subscription
        ? Math.max(0, Math.ceil((new Date(subscription.endDate) - new Date()) / (24 * 60 * 60 * 1000)))
        : 0,
    },
  });
};

export const updatePharmacyProfile = async (req, res) => {
  const avatar = req.body.avatar === undefined ? undefined : String(req.body.avatar).trim();
  if (avatar && !/^https:\/\/res\.cloudinary\.com\/[^/]+\//i.test(avatar)) {
    return res.status(400).json({ success: false, message: "Profile image must be uploaded to Cloudinary" });
  }

  const allowed = [
    "name", "ownerName", "email", "phone", "drugLicense", "gstNumber",
    "city", "state", "address", "website",
  ];
  const updates = {};

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = req.body[key];
    }
  }

  const pharmacy = await Pharmacy.findByIdAndUpdate(
    req.pharmacyId,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  let admin = req.admin;
  if (avatar !== undefined) {
    admin = await Admin.findByIdAndUpdate(
      req.admin.id,
      { $set: { avatar } },
      { returnDocument: "after", runValidators: true }
    );
  }

  return res.status(200).json({
    success: true,
    message: "Pharmacy profile updated",
    pharmacy,
    admin: admin ? { id: admin._id, name: admin.name, email: admin.email, avatar: admin.avatar || "" } : null,
  });
};

export const changeAdminPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Current password and new password are required",
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: "New password must be at least 6 characters",
    });
  }

  const admin = await Admin.findById(req.admin.id).select("+password");
  const isMatch = await bcrypt.compare(currentPassword, admin.password);

  if (!isMatch) {
    return res.status(400).json({
      success: false,
      message: "Current password is incorrect",
    });
  }

  admin.password = await bcrypt.hash(newPassword, 12);
  await admin.save();

  return res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
};

export const getDashboard = async (req, res) => {
  const pharmacyId = req.pharmacyId;
  const pharmacyObjectId = new mongoose.Types.ObjectId(String(pharmacyId));
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = nextMonthKey();
  const trendMonths = lastNMonths(6);

  const [
    totalMedicines,
    lowStockCount,
    outOfStockCount,
    totalCustomers,
    totalSuppliers,
    totalBills,
    thisMonthSalesAgg,
    salesAgg,
    purchaseAgg,
    pendingDuesAgg,
    recentInvoices,
    lowStockItems,
    expiringSoon,
    salesTrendAgg,
    purchaseTrendAgg,
    todaySalesAgg,
  ] = await Promise.all([
    Medicine.countDocuments({ pharmacyId }),
    Medicine.countDocuments({ pharmacyId, $expr: { $lte: ["$stock", "$minStock"] } }),
    Medicine.countDocuments({ pharmacyId, stock: 0 }),
    Customer.countDocuments({ pharmacyId }),
    Supplier.countDocuments({ pharmacyId }),
    Invoice.countDocuments({ pharmacyId }),
    Invoice.aggregate([
      { $match: { pharmacyId: pharmacyObjectId, date: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } },
    ]),
    Sale.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Purchase.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Customer.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: null, total: { $sum: "$pendingDue" } } }]),
    Invoice.find({ pharmacyId }).sort({ date: -1, createdAt: -1 }).limit(5).lean(),
    Medicine.find({ pharmacyId, $expr: { $lte: ["$stock", "$minStock"] } })
      .sort({ stock: 1, name: 1 })
      .limit(5)
      .select("name brand stock minStock rack batch")
      .lean(),
    Medicine.find({ pharmacyId, expiry: { $gte: "0000-00", $lte: `${nextMonth}-31` } })
      .sort({ expiry: 1, name: 1 })
      .limit(5)
      .select("name brand expiry batch stock")
      .lean(),
    Sale.aggregate([
      { $match: { pharmacyId: pharmacyObjectId } },
      {
        $group: {
          _id: { y: { $year: "$date" }, m: { $month: "$date" } },
          sales: { $sum: "$total" },
        },
      },
    ]),
    Purchase.aggregate([
      { $match: { pharmacyId: pharmacyObjectId } },
      {
        $group: {
          _id: { y: { $year: "$date" }, m: { $month: "$date" } },
          purchases: { $sum: "$total" },
        },
      },
    ]),
    Invoice.aggregate([
      { $match: { pharmacyId: pharmacyObjectId, date: { $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) } } },
      { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } },
    ]),
  ]);

  const salesMap = new Map(salesTrendAgg.map((r) => [`${r._id.y}-${String(r._id.m).padStart(2, "0")}`, r.sales]));
  const purchaseMap = new Map(purchaseTrendAgg.map((r) => [`${r._id.y}-${String(r._id.m).padStart(2, "0")}`, r.purchases]));
  const salesTrends = {
    "6m": trendMonths.map((m) => ({
      label: m.label,
      sales: salesMap.get(m.key) || 0,
      purchases: purchaseMap.get(m.key) || 0,
    })),
  };

  const mapInvoice = (inv) => ({
    ...inv,
    id: inv.invoiceNumber || String(inv._id),
    _id: inv._id,
    date: inv.date,
    status: inv.status || inv.paymentStatus,
  });

  return res.status(200).json({
    success: true,
    stats: {
      totalMedicines,
      lowStockMedicines: lowStockCount,
      outOfStockCount,
      totalCustomers,
      totalSuppliers,
      totalBills,
      totalSales: salesAgg[0]?.count || 0,
      totalSalesAmount: salesAgg[0]?.total || 0,
      thisMonthSalesAmount: thisMonthSalesAgg[0]?.total || 0,
      thisMonthBills: thisMonthSalesAgg[0]?.count || 0,
      todaySalesAmount: todaySalesAgg[0]?.total || 0,
      todayBills: todaySalesAgg[0]?.count || 0,
      totalPurchaseAmount: purchaseAgg[0]?.total || 0,
      pendingDues: pendingDuesAgg[0]?.total || 0,
    },
    recentInvoices: recentInvoices.map(mapInvoice),
    lowStockItems,
    expiringSoon,
    salesTrends,
  });
};

export const getWebsiteContent = async (req, res) => {
  const [categories, medicines, pharmacy] = await Promise.all([
    Category.find({ pharmacyId: req.pharmacyId }).sort({ name: 1 }),
    Medicine.find({ pharmacyId: req.pharmacyId }).sort({ name: 1 }),
    Pharmacy.findById(req.pharmacyId),
  ]);

  return res.status(200).json({
    success: true,
    subdomain: pharmacy.subdomain,
    website: pharmacy.website,
    categories,
    medicines,
  });
};

export const getDashboardBundle = async (req, res) => {
  const pharmacyId = req.pharmacyId;
  const pharmacyObjectId = new mongoose.Types.ObjectId(String(pharmacyId));
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = nextMonthKey();
  const trendMonths = lastNMonths(6);

  const [
    medicines,
    customers,
    invoices,
    totalSuppliers,
    salesAgg,
    purchaseAgg,
    pendingDuesAgg,
    thisMonthSalesAgg,
    todaySalesAgg,
    salesTrendAgg,
    purchaseTrendAgg,
    subscriptionState,
  ] = await Promise.all([
    Medicine.find({ pharmacyId }).sort({ name: 1 }).lean(),
    Customer.find({ pharmacyId }).sort({ createdAt: -1 }).lean(),
    Invoice.find({ pharmacyId }).sort({ date: -1, createdAt: -1 }).lean(),
    Supplier.countDocuments({ pharmacyId }),
    Sale.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Purchase.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Customer.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: null, total: { $sum: "$pendingDue" } } }]),
    Invoice.aggregate([{ $match: { pharmacyId: pharmacyObjectId, date: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Invoice.aggregate([{ $match: { pharmacyId: pharmacyObjectId, date: { $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) } } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Sale.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: { y: { $year: "$date" }, m: { $month: "$date" } }, sales: { $sum: "$total" } } }]),
    Purchase.aggregate([{ $match: { pharmacyId: pharmacyObjectId } }, { $group: { _id: { y: { $year: "$date" }, m: { $month: "$date" } }, purchases: { $sum: "$total" } } }]),
    syncSubscriptionStatus(pharmacyId),
  ]);

  const salesMap = new Map(salesTrendAgg.map((r) => [`${r._id.y}-${String(r._id.m).padStart(2, "0")}`, r.sales]));
  const purchaseMap = new Map(purchaseTrendAgg.map((r) => [`${r._id.y}-${String(r._id.m).padStart(2, "0")}`, r.purchases]));
  const lowStockItems = medicines.filter((m) => (m.stock || 0) <= (m.minStock ?? 10));
  const outOfStockCount = medicines.filter((m) => (m.stock || 0) === 0).length;
  const expiryCutoff = `${nextMonth}-31`;
  const expiringSoon = medicines.filter((m) => m.expiry && m.expiry <= expiryCutoff).sort((a, b) => (a.expiry || "").localeCompare(b.expiry || "")).slice(0, 5);
  const mapInvoice = (inv) => ({ ...inv, id: inv.invoiceNumber || String(inv._id), status: inv.status || inv.paymentStatus });
  const mapMedicine = (m) => ({ ...m, id: String(m._id) });
  const mapCustomer = (c) => ({ ...c, id: String(c._id), lastVisit: c.lastVisit ? new Date(c.lastVisit).toISOString().slice(0, 10) : (c.createdAt ? new Date(c.createdAt).toISOString().slice(0, 10) : "") });

  const pharmacy = req.pharmacy?.toObject ? req.pharmacy.toObject() : req.pharmacy;
  const store = {
    id: String(pharmacy._id),
    name: pharmacy.name,
    owner: pharmacy.ownerName,
    ownerName: pharmacy.ownerName,
    initials: (pharmacy.name || "P").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(),
    ownerInitials: (pharmacy.ownerName || "A").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(),
    avatar: req.admin.avatar || "",
    role: "Store Admin",
    plan: subscriptionState?.subscription?.plan || "free_trial",
    trialDaysLeft: subscriptionState?.subscription ? Math.max(0, Math.ceil((new Date(subscriptionState.subscription.endDate) - now) / (24 * 60 * 60 * 1000))) : 0,
    subdomain: pharmacy.subdomain,
    domain: `${pharmacy.subdomain}.pharmacy.com`,
    email: pharmacy.email,
    phone: pharmacy.phone,
    drugLicense: pharmacy.drugLicense || "",
    gstNumber: pharmacy.gstNumber || "",
    address: formatPharmacyAddress(pharmacy),
    whatsapp: pharmacy.website?.whatsapp || pharmacy.phone || "",
    shopMode: pharmacy.website?.shopMode || "stock_only",
    invoicePrefix: pharmacy.website?.invoicePrefix || "INV-",
    gstRate: pharmacy.website?.gstRate ?? 12,
    tagline: pharmacy.website?.tagline || "",
    websiteName: pharmacy.website?.name || pharmacy.name,
    logo: pharmacy.website?.logo || "",
  };

  return res.status(200).json({
    success: true,
    store,
    stats: {
      totalMedicines: medicines.length,
      lowStockMedicines: lowStockItems.length,
      outOfStockCount,
      totalCustomers: customers.length,
      totalSuppliers,
      totalBills: invoices.length,
      totalSales: salesAgg[0]?.count || 0,
      totalSalesAmount: salesAgg[0]?.total || 0,
      thisMonthSalesAmount: thisMonthSalesAgg[0]?.total || 0,
      thisMonthBills: thisMonthSalesAgg[0]?.count || 0,
      todaySalesAmount: todaySalesAgg[0]?.total || 0,
      todayBills: todaySalesAgg[0]?.count || 0,
      totalPurchaseAmount: purchaseAgg[0]?.total || 0,
      pendingDues: pendingDuesAgg[0]?.total || 0,
    },
    medicines: medicines.map(mapMedicine),
    customers: customers.map(mapCustomer),
    invoices: invoices.map(mapInvoice),
    recentInvoices: invoices.slice(0, 5).map(mapInvoice),
    lowStockItems: lowStockItems.slice(0, 5).map(mapMedicine),
    expiringSoon: expiringSoon.map(mapMedicine),
    salesTrends: {
      "6m": trendMonths.map((m) => ({ label: m.label, sales: salesMap.get(m.key) || 0, purchases: purchaseMap.get(m.key) || 0 })),
    },
    subscription: subscriptionState?.subscription ? {
      plan: subscriptionState.subscription.plan,
      status: subscriptionState.subscription.status,
      endDate: subscriptionState.subscription.endDate,
      isActive: subscriptionState.isActive,
      daysRemaining: store.trialDaysLeft,
    } : null,
  });
};


