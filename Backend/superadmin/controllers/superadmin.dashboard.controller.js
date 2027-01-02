import Pharmacy from "../../modules/pharmacy.model.js";
import Subscription from "../../modules/subscription.model.js";
import Admin from "../../modules/admin.model.js";
import SuperAdminAuditLog from "../models/superAdminAuditLog.model.js";

const monthKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const monthLabel = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short" });
};
const lastNMonths = (n = 6) => {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) out.push(monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
  return out;
};

const planLabel = (plan) => ({ free_trial: "Starter", monthly: "Growth", yearly: "Enterprise" }[plan] || plan || "Unknown");

export const getDashboardStats = async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [totalPharmacies, activePharmacies, pendingPharmacies, suspendedPharmacies, expiredPharmacies, totalAdmins, activeSubscriptions, trialSubscriptions, paidSubscriptions, revenueAgg, monthRevenueAgg] =
    await Promise.all([
      Pharmacy.countDocuments(),
      Pharmacy.countDocuments({ status: "active" }),
      Pharmacy.countDocuments({ status: "pending_payment" }),
      Pharmacy.countDocuments({ status: "suspended" }),
      Pharmacy.countDocuments({ status: "expired" }),
      Admin.countDocuments(),
      Subscription.countDocuments({ status: "active" }),
      Subscription.countDocuments({ plan: "free_trial" }),
      Subscription.countDocuments({ plan: { $in: ["monthly", "yearly"] }, status: "active" }),
      Subscription.aggregate([{ $match: { paymentStatus: "verified" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
      Subscription.aggregate([{ $match: { paymentStatus: "verified", verifiedAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalPharmacies,
      activePharmacies,
      pendingPharmacies,
      suspendedPharmacies,
      expiredPharmacies,
      totalAdmins,
      activeSubscriptions,
      trialSubscriptions,
      paidSubscriptions,
      totalRevenue: revenueAgg[0]?.total || 0,
      monthlyRevenue: monthRevenueAgg[0]?.total || 0,
    },
  });
};

export const getDashboardOverview = async (req, res) => {
  const keys = lastNMonths(6);
  const [pharmacies, subs, recentPharmacies, recentSubs, recentLogs] = await Promise.all([
    Pharmacy.find().select("status createdAt").lean(),
    Subscription.find().select("plan status amount paymentStatus verifiedAt createdAt pharmacyId endDate updatedAt").lean(),
    Pharmacy.find().sort({ createdAt: -1 }).limit(6).populate("subscription", "plan status amount endDate paymentStatus").lean(),
    Subscription.find().sort({ updatedAt: -1 }).limit(6).populate("pharmacyId", "name subdomain").lean(),
    SuperAdminAuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  const revenueByMonth = new Map(keys.map((k) => [k, 0]));
  const tenantsByMonth = new Map(keys.map((k) => [k, 0]));
  for (const s of subs) {
    // count plan purchase revenue by verified date (or creation) for purchase-plan reporting
    if (s.paymentStatus === "verified") {
      const k = monthKey(s.verifiedAt || s.createdAt);
      if (revenueByMonth.has(k)) revenueByMonth.set(k, revenueByMonth.get(k) + (Number(s.amount) || 0));
    }
  }
  for (const p of pharmacies) {
    const k = monthKey(p.createdAt);
    if (tenantsByMonth.has(k)) tenantsByMonth.set(k, tenantsByMonth.get(k) + 1);
  }

  const planBreakdown = ["free_trial", "monthly", "yearly"].map((plan) => ({
    plan,
    label: planLabel(plan),
    count: subs.filter((s) => s.plan === plan).length,
    active: subs.filter((s) => s.plan === plan && s.status === "active").length,
    revenue: subs.filter((s) => s.plan === plan && s.paymentStatus === "verified").reduce((sum, s) => sum + (Number(s.amount) || 0), 0),
  }));

  const recentPayments = recentSubs.map((s) => ({
    id: s.paymentId || `SUB-${s._id}`,
    subscriptionId: s._id,
    tenant: s.pharmacyId?.name || "Unknown Pharmacy",
    plan: s.plan,
    amount: Number(s.amount) || 0,
    status: s.paymentStatus === "verified" ? "Paid" : s.paymentStatus === "failed" ? "Failed" : "Pending",
    date: s.verifiedAt || s.updatedAt || s.createdAt,
  }));

  const activeSubs = subs.filter((s) => s.status === "active");
  const mrr = activeSubs.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const paidCount = subs.filter((s) => s.paymentStatus === "verified").length;
  const pendingCount = subs.filter((s) => s.paymentStatus === "pending").length;
  const failedCount = subs.filter((s) => s.paymentStatus === "failed").length;

  return res.status(200).json({
    success: true,
    data: {
      stats: {
        totalPharmacies: pharmacies.length,
        activePharmacies: pharmacies.filter((p) => p.status === "active").length,
        pendingPharmacies: pharmacies.filter((p) => p.status === "pending_payment").length,
        totalAdmins: await Admin.countDocuments(),
        activeSubscriptions: activeSubs.length,
        totalRevenue: subs.filter((s) => s.paymentStatus === "verified").reduce((sum, s) => sum + (Number(s.amount) || 0), 0),
        monthlyRevenue: mrr,
        paidCount,
        pendingCount,
        failedCount,
      },
      series: keys.map((key) => ({ key, label: monthLabel(key), revenue: revenueByMonth.get(key) || 0, tenants: tenantsByMonth.get(key) || 0 })),
      planBreakdown,
      recentTenants: recentPharmacies,
      recentPayments,
      recentAudit: recentLogs,
    },
  });
};

export const getReportsSummary = async (req, res) => {
  const [statusAgg, planAgg, monthlyRevenue, subs, recentSubs] = await Promise.all([
    Pharmacy.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Subscription.aggregate([{ $group: { _id: "$plan", count: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "verified"] }, "$amount", 0] } }, active: { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } } } }]),
    Subscription.aggregate([
      { $match: { paymentStatus: "verified" } },
      { $group: { _id: { y: { $year: { $ifNull: ["$verifiedAt", "$createdAt"] } }, m: { $month: { $ifNull: ["$verifiedAt", "$createdAt"] } } }, revenue: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { "_id.y": 1, "_id.m": 1 } },
      { $limit: 12 },
    ]),
    Subscription.find().select("plan status amount paymentStatus verifiedAt createdAt updatedAt paymentGateway").lean(),
    Subscription.find().sort({ updatedAt: -1 }).limit(10).populate("pharmacyId", "name subdomain").lean(),
  ]);

  const monthly = monthlyRevenue.map((r) => {
    const key = `${r._id.y}-${String(r._id.m).padStart(2, "0")}`;
    return { key, label: monthLabel(key), revenue: r.revenue, payments: r.count };
  });

  const totalRevenue = subs.filter((s) => s.paymentStatus === "verified").reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const paidCount = subs.filter((s) => s.paymentStatus === "verified").length;
  const pendingCount = subs.filter((s) => s.paymentStatus === "pending").length;
  const failedCount = subs.filter((s) => s.paymentStatus === "failed").length;
  const activeCount = subs.filter((s) => s.status === "active").length;

  return res.status(200).json({
    success: true,
    data: {
      // purchase-plan focused report
      summary: { totalRevenue, paidCount, pendingCount, failedCount, activeCount, totalPurchases: subs.length },
      pharmacyStatus: statusAgg.map((r) => ({ status: r._id || "unknown", count: r.count })),
      planBreakdown: planAgg.map((r) => ({ plan: r._id || "unknown", label: planLabel(r._id), count: r.count, revenue: r.revenue, active: r.active })),
      monthlyRevenue: monthly,
      recentPurchases: recentSubs.map((s) => ({
        id: s.paymentId || `SUB-${s._id}`,
        tenant: s.pharmacyId?.name || "Unknown Pharmacy",
        plan: s.plan,
        planLabel: planLabel(s.plan),
        amount: Number(s.amount) || 0,
        status: s.paymentStatus === "verified" ? "Paid" : s.paymentStatus === "failed" ? "Failed" : "Pending",
        paymentGateway: s.paymentGateway || "Online Payment",
        date: s.verifiedAt || s.updatedAt || s.createdAt,
      })),
    },
  });
};
