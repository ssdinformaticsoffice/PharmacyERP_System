import Subscription from "../modules/subscription.model.js";
import Pharmacy from "../modules/pharmacy.model.js";
import Plan from "../superadmin/models/plan.model.js";

const FALLBACK_PLANS = {
  free_trial: { amount: 0, days: 14 },
  monthly: { amount: 999, days: 30 },
  yearly: { amount: 4999, days: 365 },
};

export const getPlanDetails = async (planKey) => {
  const key = String(planKey || "").trim().toLowerCase();
  if (!key) return null;
  const dbPlan = await Plan.findOne({ key, isActive: true }).lean();
  if (dbPlan) {
    const amount = Number(dbPlan.monthlyPrice ?? dbPlan.amount ?? 0);
    const planType = dbPlan.planType || (["free_trial", "monthly", "yearly"].includes(key) ? key : "monthly");
    const days = Number(dbPlan.durationDays || (planType === "yearly" ? 365 : planType === "free_trial" ? 14 : 30));
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
    return { amount, startDate, endDate, days, key: dbPlan.key, planType, name: dbPlan.name };
  }
  if (await Plan.exists({})) return null;
  const details = FALLBACK_PLANS[key];
  if (!details) return null;
  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + details.days * 24 * 60 * 60 * 1000);
  return { amount: details.amount, startDate, endDate, days: details.days, key };
};

export const syncSubscriptionStatus = async (pharmacyId) => {
  const subscription = await Subscription.findOne({ pharmacyId });

  if (!subscription) {
    return { subscription: null, isActive: false };
  }

  if (subscription.status === "active" && new Date(subscription.endDate) <= new Date()) {
    subscription.status = "expired";
    await subscription.save();

    await Pharmacy.findByIdAndUpdate(pharmacyId, { status: "expired" });
  }

  return {
    subscription,
    isActive: subscription.status === "active" && new Date(subscription.endDate) > new Date(),
  };
};

export const checkSubscription = async (req, res, next) => {
  try {
    const { subscription, isActive } = await syncSubscriptionStatus(req.pharmacyId);

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message: "No active subscription found. Please subscribe to continue.",
      });
    }

    if (!isActive) {
      return res.status(403).json({
        success: false,
        message: "Subscription expired. Please renew your plan to continue.",
        subscription: {
          plan: subscription.plan,
          endDate: subscription.endDate,
          status: subscription.status,
        },
      });
    }

    req.subscription = subscription;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error checking subscription",
    });
  }
};

export default checkSubscription;
