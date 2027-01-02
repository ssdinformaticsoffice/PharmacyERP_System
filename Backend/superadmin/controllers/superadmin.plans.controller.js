import Plan from "../models/plan.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const DEFAULT_PLANS = [
  { key: "free_trial", name: "Free Trial", tagline: "Try billing, inventory & website", monthlyPrice: 0, annualPrice: 0, durationDays: 14, branchesLimit: "1 branch", usersLimit: "2 staff users", storage: "Basic storage", features: ["POS & Billing", "Basic Inventory", "Store Website"], popular: false, isActive: true, sortOrder: 0 },
  { key: "monthly", name: "Monthly Plan", tagline: "Full ERP for growing pharmacies", monthlyPrice: 1999, annualPrice: 1999, durationDays: 30, branchesLimit: "Up to 5 branches", usersLimit: "Up to 25 staff users", storage: "Standard cloud storage", features: ["Everything in Trial", "GST Reports", "Customer History", "Priority Support"], popular: true, isActive: true, sortOrder: 1 },
  { key: "yearly", name: "Yearly Plan", tagline: "All features with yearly savings", monthlyPrice: 14999, annualPrice: 14999, durationDays: 365, branchesLimit: "Unlimited branches", usersLimit: "Unlimited staff users", storage: "Extended cloud storage", features: ["Everything in Monthly", "Yearly Savings", "Priority Onboarding"], popular: false, isActive: true, sortOrder: 2 },
];

export const getPlans = async (req, res) => {
  const count = await Plan.countDocuments();
  if (count === 0) await Plan.insertMany(DEFAULT_PLANS);
  const filter = req.query.active === "true" ? { isActive: true } : {};
  const plans = await Plan.find(filter).sort({ sortOrder: 1, createdAt: 1 });
  return res.status(200).json({ success: true, count: plans.length, data: plans });
};

export const createPlan = async (req, res) => {
  const plan = await Plan.create(req.body);
  await logSuperAdminAction(req, { action: "Created plan", target: plan.name, severity: "Success", meta: { planId: plan._id } });
  return res.status(201).json({ success: true, message: "Plan created", data: plan });
};

export const updatePlan = async (req, res) => {
  const plan = await Plan.findByIdAndUpdate(req.params.id, { $set: req.body }, { returnDocument: 'after', runValidators: true });
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  await logSuperAdminAction(req, { action: "Updated plan", target: plan.name, severity: "Info", meta: { planId: plan._id } });
  return res.status(200).json({ success: true, message: "Plan updated", data: plan });
};

export const deletePlan = async (req, res) => {
  const plan = await Plan.findByIdAndDelete(req.params.id);
  if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });
  await logSuperAdminAction(req, { action: "Deleted plan", target: plan.name, severity: "Warning", meta: { planId: plan._id } });
  return res.status(200).json({ success: true, message: "Plan deleted" });
};
