import Subscription from "../../modules/subscription.model.js";
import Pharmacy from "../../modules/pharmacy.model.js";
import Plan from "../models/plan.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const escapeRegex = (v = "") => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getAllSubscriptions = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.plan) filter.plan = req.query.plan;

  const subscriptions = await Subscription.find(filter)
    .populate("pharmacyId", "name email subdomain status ownerName city")
    .sort({ createdAt: -1 });

  const search = req.query.search?.trim();
  const data = search
    ? subscriptions.filter((s) => {
        const rx = new RegExp(escapeRegex(search), "i");
        const p = s.pharmacyId || {};
        return rx.test(p.name || "") || rx.test(p.email || "") || rx.test(p.subdomain || "") || rx.test(s.paymentId || "");
      })
    : subscriptions;

  return res.status(200).json({ success: true, count: data.length, data });
};

export const extendSubscription = async (req, res) => {
  const { days, plan } = req.body;
  const addDays = Number(days);
  if (!addDays || addDays <= 0) {
    return res.status(400).json({ success: false, message: "days must be a positive number" });
  }
  if (plan && !(await Plan.exists({ key: plan }))) {
    return res.status(400).json({ success: false, message: "Invalid plan" });
  }

  const subscription = await Subscription.findOne({ pharmacyId: req.params.pharmacyId });
  if (!subscription) return res.status(404).json({ success: false, message: "Subscription not found" });

  const baseDate = new Date(subscription.endDate) > new Date() ? new Date(subscription.endDate) : new Date();
  subscription.renewalHistory.push({
    plan: subscription.plan,
    amount: subscription.amount,
    startDate: subscription.startDate,
    endDate: subscription.endDate,
    paymentId: subscription.paymentId,
    renewedAt: new Date(),
  });
  subscription.endDate = new Date(baseDate.getTime() + addDays * 24 * 60 * 60 * 1000);
  if (plan) subscription.plan = plan;
  subscription.status = "active";
  await subscription.save();
  await Pharmacy.findByIdAndUpdate(req.params.pharmacyId, { status: "active" });

  await logSuperAdminAction(req, {
    action: `Extended subscription by ${addDays} days`,
    target: String(req.params.pharmacyId),
    severity: "Success",
    meta: { pharmacyId: req.params.pharmacyId, days: addDays, plan: plan || subscription.plan },
  });

  return res.status(200).json({ success: true, message: "Subscription extended successfully", data: subscription });
};

export const updateSubscriptionStatus = async (req, res) => {
  const { status } = req.body;
  if (!["pending", "active", "expired", "cancelled"].includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid subscription status" });
  }
  const subscription = await Subscription.findOneAndUpdate(
    { pharmacyId: req.params.pharmacyId },
    { status },
    { returnDocument: 'after', runValidators: true }
  );
  if (!subscription) return res.status(404).json({ success: false, message: "Subscription not found" });

  if (status === "expired" || status === "cancelled") {
    await Pharmacy.findByIdAndUpdate(req.params.pharmacyId, { status: status === "expired" ? "expired" : "suspended" });
  }
  if (status === "active") {
    await Pharmacy.findByIdAndUpdate(req.params.pharmacyId, { status: "active" });
  }

  await logSuperAdminAction(req, {
    action: `Updated subscription status to ${status}`,
    target: String(req.params.pharmacyId),
    severity: status === "active" ? "Success" : "Warning",
  });
  return res.status(200).json({ success: true, message: "Subscription updated", data: subscription });
};
