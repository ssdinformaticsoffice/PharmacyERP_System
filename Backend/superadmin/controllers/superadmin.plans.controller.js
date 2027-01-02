import mongoose from "mongoose";
import Plan from "../models/plan.model.js";
import Subscription from "../../modules/subscription.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const DEFAULT_PLANS = [
  { key: "free_trial", planType: "free_trial", name: "Free Trial", tagline: "Try billing, inventory & website", monthlyPrice: 0, annualPrice: 0, durationDays: 14, branchesLimit: "1 branch", usersLimit: "2 staff users", storage: "Basic storage", features: ["POS & Billing", "Basic Inventory", "Store Website"], popular: false, isActive: true, sortOrder: 0 },
  { key: "monthly", planType: "monthly", name: "Monthly Plan", tagline: "Full ERP for growing pharmacies", monthlyPrice: 1999, annualPrice: 1999, durationDays: 30, branchesLimit: "Up to 5 branches", usersLimit: "Up to 25 staff users", storage: "Standard cloud storage", features: ["Everything in Trial", "GST Reports", "Customer History", "Priority Support"], popular: true, isActive: true, sortOrder: 1 },
  { key: "yearly", planType: "yearly", name: "Yearly Plan", tagline: "All features with yearly savings", monthlyPrice: 14999, annualPrice: 14999, durationDays: 365, branchesLimit: "Unlimited branches", usersLimit: "Unlimited staff users", storage: "Extended cloud storage", features: ["Everything in Monthly", "Yearly Savings", "Priority Onboarding"], popular: false, isActive: true, sortOrder: 2 },
];
const PLAN_TYPES = ["free_trial", "monthly", "yearly"];

export const getPlans = async (req, res) => {
  const count = await Plan.countDocuments();
  if (count === 0) await Plan.insertMany(DEFAULT_PLANS);
  const filter = req.query.active === "true" ? { isActive: true } : {};
  const plans = await Plan.find(filter).sort({ sortOrder: 1, createdAt: 1 });
  return res.status(200).json({ success: true, count: plans.length, data: plans });
};

export const createPlan = async (req, res) => {
  const planType = String(req.body.planType || "").trim().toLowerCase();
  if (!PLAN_TYPES.includes(planType)) {
    return res.status(400).json({ success: false, message: "Choose Free, Monthly or Yearly plan type" });
  }
  const plan = await Plan.create({
    ...req.body,
    key: `${planType}-${new mongoose.Types.ObjectId().toString()}`,
    planType,
  });
  await logSuperAdminAction(req, { action: "Created plan", target: plan.name, severity: "Success", meta: { planId: plan._id } });
  return res.status(201).json({ success: true, message: "Plan created", data: plan });
};

export const updatePlan = async (req, res) => {
  const updates = { ...req.body };
  delete updates.key;
  if (updates.planType !== undefined) {
    updates.planType = String(updates.planType).trim().toLowerCase();
    if (!PLAN_TYPES.includes(updates.planType)) {
      return res.status(400).json({ success: false, message: "Choose Free, Monthly or Yearly plan type" });
    }
  }
  const plan = await Plan.findByIdAndUpdate(req.params.id, { $set: updates }, { returnDocument: "after", runValidators: true });
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  await logSuperAdminAction(req, { action: "Updated plan", target: plan.name, severity: "Info", meta: { planId: plan._id } });
  return res.status(200).json({ success: true, message: "Plan updated", data: plan });
};

export const deletePlan = async (req, res) => {
  const plan = await Plan.findById(req.params.id);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  const subscriptionCount = await Subscription.countDocuments({
    $or: [{ plan: plan.key }, { "renewalHistory.plan": plan.key }],
  });
  if (subscriptionCount) {
    return res.status(409).json({
      success: false,
      message: "This plan is linked to subscription history and cannot be deleted. Deactivate it instead.",
    });
  }
  await plan.deleteOne();
  await logSuperAdminAction(req, { action: "Deleted plan", target: plan.name, severity: "Warning", meta: { planId: plan._id } });
  return res.status(200).json({ success: true, message: "Plan deleted" });
};
