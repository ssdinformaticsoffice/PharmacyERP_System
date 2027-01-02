import express from "express";
import {
  adminLogin,
  getAdminProfile,
  updatePharmacyProfile,
  changeAdminPassword,
  getDashboard,
  getDashboardBundle,
  getWebsiteContent,
} from "../controller/admin.controller.js";
import { protectAdmin } from "../middlewares/adminAuth.middleware.js";
import { checkSubscription } from "../middlewares/subscription.middleware.js";
import { uploadAdminProfileImage } from "../controller/imageUpload.controller.js";

const router = express.Router();

router.post("/login", adminLogin);

router.get("/profile", protectAdmin, getAdminProfile);
router.post("/profile/avatar", protectAdmin, express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "5mb" }), uploadAdminProfileImage);
router.put("/profile", protectAdmin, checkSubscription, updatePharmacyProfile);
router.post("/change-password", protectAdmin, checkSubscription, changeAdminPassword);
router.get("/dashboard", protectAdmin, checkSubscription, getDashboard);
router.get("/dashboard/bundle", protectAdmin, checkSubscription, getDashboardBundle);
router.get("/website", protectAdmin, checkSubscription, getWebsiteContent);

export default router;
