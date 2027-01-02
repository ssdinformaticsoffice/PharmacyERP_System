import mongoose from "mongoose";
import Subscription from "../../modules/subscription.model.js";
import Pharmacy from "../../modules/pharmacy.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const escapeRegex = (v = "") => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPaymentRow = (s) => ({
  id: s.paymentId || `SUB-${s._id}`,
  subscriptionId: s._id,
  pharmacyId: s.pharmacyId?._id,
  tenant: s.pharmacyId?.name || "Unknown Pharmacy",
  subdomain: s.pharmacyId?.subdomain || "",
  plan: s.plan,
  amount: Number(s.amount) || 0,
  currency: s.currency || "INR",
  status: s.paymentStatus === "verified" ? "Paid" : s.paymentStatus === "failed" ? "Failed" : "Pending",
  paymentStatus: s.paymentStatus,
  method: s.paymentGateway || "Online Payment",
  paymentGateway: s.paymentGateway || "Online Payment",
  date: s.verifiedAt || s.updatedAt || s.createdAt,
  createdAt: s.createdAt,
});

export const getPayments = async (req, res) => {
  const filter = { paymentStatus: { $in: ["verified", "pending", "failed"] } };
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.plan) filter.plan = req.query.plan;

  const subs = await Subscription.find(filter)
    .populate("pharmacyId", "name subdomain email")
    .sort({ updatedAt: -1 });

  const search = req.query.search?.trim();
  const rows = subs
    .map(toPaymentRow)
    .filter((r) => {
      if (!search) return true;
      const rx = new RegExp(escapeRegex(search), "i");
      return rx.test(r.tenant) || rx.test(r.id) || rx.test(r.subdomain) || rx.test(r.plan);
    });

  const totalCollected = rows.filter((r) => r.paymentStatus === "verified").reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  return res.status(200).json({ success: true, count: rows.length, totalCollected, data: rows });
};

export const updatePaymentStatus = async (req, res) => {
  const { status, paymentStatus } = req.body;
  const requested = String(paymentStatus || status || "").toLowerCase();
  const statusMap = { paid: "verified", verified: "verified", pending: "pending", failed: "failed" };
  const nextPaymentStatus = statusMap[requested];
  if (!nextPaymentStatus) {
    return res.status(400).json({ success: false, message: "Invalid payment status" });
  }

  const id = req.params.id;
  const query = mongoose.isValidObjectId(id) ? { $or: [{ paymentId: id }, { _id: id }] } : { paymentId: id };
  const subscription = await Subscription.findOne(query).populate("pharmacyId", "name subdomain email");
  if (!subscription) return res.status(404).json({ success: false, message: "Payment not found" });

  subscription.paymentStatus = nextPaymentStatus;
  if (nextPaymentStatus === "verified" && !subscription.verifiedAt) subscription.verifiedAt = new Date();
  if (nextPaymentStatus === "active" || nextPaymentStatus === "verified") subscription.status = "active";
  if (!subscription.paymentId) subscription.paymentId = `PAY-${subscription._id.toString().slice(-6).toUpperCase()}`;
  await subscription.save();

  await logSuperAdminAction(req, {
    action: `Marked payment as ${nextPaymentStatus}`,
    target: subscription.paymentId,
    severity: nextPaymentStatus === "failed" ? "Warning" : "Success",
  });

  return res.status(200).json({ success: true, message: "Payment status updated", data: toPaymentRow(subscription) });
};

export const deletePayment = async (req, res) => {
  const id = req.params.id;
  const query = mongoose.isValidObjectId(id) ? { $or: [{ paymentId: id }, { _id: id }] } : { paymentId: id };
  const subscription = await Subscription.findOne(query);
  if (!subscription) return res.status(404).json({ success: false, message: "Payment not found" });

  await Pharmacy.updateMany({ subscription: subscription._id }, { $unset: { subscription: "" } });
  await Subscription.findByIdAndDelete(subscription._id);

  await logSuperAdminAction(req, {
    action: "Deleted payment record",
    target: subscription.paymentId || String(subscription._id),
    severity: "Warning",
  });

  return res.status(200).json({ success: true, message: "Payment record deleted" });
};
