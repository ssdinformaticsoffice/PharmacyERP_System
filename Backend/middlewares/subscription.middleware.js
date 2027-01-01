import Subscription from "../modules/subscription.model.js";
import Pharmacy from "../modules/pharmacy.model.js";

const PLANS = {
  free_trial: { amount: 0, days: 14 },
  monthly: { amount: 999, days: 30 },
  yearly: { amount: 4999, days: 365 },
};

export { PLANS };

export const getPlanDetails = (plan) => {
  const details = PLANS[plan];
  if (!details) return null;
  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + details.days * 24 * 60 * 60 * 1000);
  return { amount: details.amount, startDate, endDate, days: details.days };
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
