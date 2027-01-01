import Subscription from "../../modules/subscription.model.js";

const escapeRegex = (v = "") => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getPayments = async (req, res) => {
  const filter = { paymentStatus: { $in: ["verified", "pending", "failed"] } };
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.plan) filter.plan = req.query.plan;

  const subs = await Subscription.find(filter)
    .populate("pharmacyId", "name subdomain email")
    .sort({ updatedAt: -1 });

  const search = req.query.search?.trim();
  const rows = subs
    .map((s) => ({
      id: s.paymentId || `SUB-${s._id}`,
      subscriptionId: s._id,
      pharmacyId: s.pharmacyId?._id,
      tenant: s.pharmacyId?.name || "Unknown Pharmacy",
      subdomain: s.pharmacyId?.subdomain || "",
      plan: s.plan,
      amount: s.amount,
      currency: s.currency || "INR",
      status: s.paymentStatus === "verified" ? "Paid" : s.paymentStatus === "failed" ? "Failed" : "Pending",
      paymentStatus: s.paymentStatus,
      paymentGateway: s.paymentGateway || "",
      date: s.verifiedAt || s.updatedAt || s.createdAt,
      createdAt: s.createdAt,
    }))
    .filter((r) => {
      if (!search) return true;
      const rx = new RegExp(escapeRegex(search), "i");
      return rx.test(r.tenant) || rx.test(r.id) || rx.test(r.subdomain) || rx.test(r.plan);
    });

  const totalCollected = rows.filter((r) => r.paymentStatus === "verified").reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  return res.status(200).json({ success: true, count: rows.length, totalCollected, data: rows });
};
