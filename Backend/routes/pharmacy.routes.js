import express from "express";
import {
  checkSubdomain,
  registerStep1,
  registerStep2,
  registerStep3,
  verifyPayment,
  renewSubscription,
  getMySubscription,
  getPublicSite,
} from "../controller/pharmacy.controller.js";
import { protectAdmin } from "../middlewares/adminAuth.middleware.js";
import Plan from "../superadmin/models/plan.model.js";

const router = express.Router();

// Public plans for landing/registration (superadmin-managed)
router.get("/public-plans", async (req, res) => {
  const plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(3).lean();
  return res.status(200).json({ success: true, data: plans });
});

router.get("/check-subdomain/:subdomain", checkSubdomain);
router.get("/public/:subdomain", getPublicSite);

router.post("/register/step1", registerStep1);
router.post("/register/step2", registerStep2);
router.post("/register/step3", registerStep3);
router.post("/payment/verify", verifyPayment);

router.get("/subscription", protectAdmin, getMySubscription);
router.post("/subscription/renew", protectAdmin, renewSubscription);

export default router;

