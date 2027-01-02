import express from "express";
import { uploadSuperAdminProfileImage } from "../../controller/imageUpload.controller.js";
import {
  createSuperAdmin,
  superAdminLogin,
  getSuperAdminProfile,
  updateSuperAdminProfile,
  changeSuperAdminPassword,
} from "../controllers/superadmin.auth.controller.js";
import {
  getAllPharmacies,
  getPharmacyById,
  updatePharmacyStatus,
  createPharmacyTenant,
  deletePharmacy,
} from "../controllers/superadmin.pharmacies.controller.js";
import {
  getAllSubscriptions,
  extendSubscription,
  updateSubscriptionStatus,
} from "../controllers/superadmin.subscriptions.controller.js";
import { getPlans, createPlan, updatePlan, deletePlan } from "../controllers/superadmin.plans.controller.js";
import { getAllAdmins, getAdminById, updateAdminStatus, getPlatformUsersSummary, invitePlatformUser } from "../controllers/superadmin.users.controller.js";
import { getPayments, updatePaymentStatus, deletePayment } from "../controllers/superadmin.payments.controller.js";
import { getDashboardStats, getDashboardOverview, getReportsSummary } from "../controllers/superadmin.dashboard.controller.js";
import { getPlatformSettings, updatePlatformSettings, getAuditLogs } from "../controllers/superadmin.settings.controller.js";
import { protectSuperAdmin } from "../../middlewares/superAdminAuth.middleware.js";

const router = express.Router();

// auth
router.post("/auth/create", createSuperAdmin);
router.post("/auth/login", superAdminLogin);
router.get("/auth/profile", protectSuperAdmin, getSuperAdminProfile);
router.post("/auth/profile/avatar", protectSuperAdmin, express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "5mb" }), uploadSuperAdminProfileImage);
router.patch("/auth/profile", protectSuperAdmin, updateSuperAdminProfile);
router.post("/auth/change-password", protectSuperAdmin, changeSuperAdminPassword);
router.patch("/auth/change-password", protectSuperAdmin, changeSuperAdminPassword);
// backward-compatible aliases
router.post("/create", createSuperAdmin);
router.post("/login", superAdminLogin);
router.get("/profile", protectSuperAdmin, getSuperAdminProfile);
router.patch("/profile", protectSuperAdmin, updateSuperAdminProfile);
router.post("/change-password", protectSuperAdmin, changeSuperAdminPassword);

// dashboard/reports
router.get("/stats", protectSuperAdmin, getDashboardStats);
router.get("/dashboard/stats", protectSuperAdmin, getDashboardStats);
router.get("/dashboard/overview", protectSuperAdmin, getDashboardOverview);
router.get("/reports/summary", protectSuperAdmin, getReportsSummary);

// pharmacies (tenants)
router.get("/pharmacies", protectSuperAdmin, getAllPharmacies);
router.post("/pharmacies", protectSuperAdmin, createPharmacyTenant);
router.get("/pharmacies/:id", protectSuperAdmin, getPharmacyById);
router.patch("/pharmacies/:id/status", protectSuperAdmin, updatePharmacyStatus);
router.delete("/pharmacies/:id", protectSuperAdmin, deletePharmacy);

// subscriptions/payments
router.get("/subscriptions", protectSuperAdmin, getAllSubscriptions);
router.patch("/subscriptions/:pharmacyId/status", protectSuperAdmin, updateSubscriptionStatus);
router.post("/subscriptions/:pharmacyId/extend", protectSuperAdmin, extendSubscription);
router.post("/pharmacies/:id/extend-subscription", protectSuperAdmin, (req, res, next) => { req.params.pharmacyId = req.params.id; return extendSubscription(req, res, next); });
router.get("/payments", protectSuperAdmin, getPayments);
router.patch("/payments/:id/status", protectSuperAdmin, updatePaymentStatus);
router.delete("/payments/:id", protectSuperAdmin, deletePayment);

// plans
router.get("/plans", protectSuperAdmin, getPlans);
router.post("/plans", protectSuperAdmin, createPlan);
router.patch("/plans/:id", protectSuperAdmin, updatePlan);
router.delete("/plans/:id", protectSuperAdmin, deletePlan);

// platform users (pharmacy admins)
router.get("/users/summary", protectSuperAdmin, getPlatformUsersSummary);
router.get("/users", protectSuperAdmin, getAllAdmins);
router.post("/users", protectSuperAdmin, invitePlatformUser);
router.get("/users/:id", protectSuperAdmin, getAdminById);
router.patch("/users/:id/status", protectSuperAdmin, updateAdminStatus);

// settings / audit
router.get("/settings", protectSuperAdmin, getPlatformSettings);
router.patch("/settings", protectSuperAdmin, updatePlatformSettings);
router.get("/audit-logs", protectSuperAdmin, getAuditLogs);

export default router;
