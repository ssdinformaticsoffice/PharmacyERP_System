import express from "express";
import {
  createSuperAdmin,
  superAdminLogin,
  getSuperAdminProfile,
  updateSuperAdminProfile,
} from "../controllers/superadmin.auth.controller.js";
import {
  getAllPharmacies,
  getPharmacyById,
  updatePharmacyStatus,
} from "../controllers/superadmin.pharmacies.controller.js";
import {
  getAllSubscriptions,
  extendSubscription,
  updateSubscriptionStatus,
} from "../controllers/superadmin.subscriptions.controller.js";
import { getPlans, createPlan, updatePlan, deletePlan } from "../controllers/superadmin.plans.controller.js";
import { getAllAdmins, getAdminById, updateAdminStatus, getPlatformUsersSummary } from "../controllers/superadmin.users.controller.js";
import { getPayments } from "../controllers/superadmin.payments.controller.js";
import { getDashboardStats, getDashboardOverview, getReportsSummary } from "../controllers/superadmin.dashboard.controller.js";
import { getPlatformSettings, updatePlatformSettings, getAuditLogs } from "../controllers/superadmin.settings.controller.js";
import { protectSuperAdmin } from "../../middlewares/superAdminAuth.middleware.js";

const router = express.Router();

// auth
router.post("/auth/create", createSuperAdmin);
router.post("/auth/login", superAdminLogin);
router.get("/auth/profile", protectSuperAdmin, getSuperAdminProfile);
router.patch("/auth/profile", protectSuperAdmin, updateSuperAdminProfile);
// backward-compatible aliases
router.post("/create", createSuperAdmin);
router.post("/login", superAdminLogin);
router.get("/profile", protectSuperAdmin, getSuperAdminProfile);

// dashboard/reports
router.get("/stats", protectSuperAdmin, getDashboardStats);
router.get("/dashboard/stats", protectSuperAdmin, getDashboardStats);
router.get("/dashboard/overview", protectSuperAdmin, getDashboardOverview);
router.get("/reports/summary", protectSuperAdmin, getReportsSummary);

// pharmacies (tenants)
router.get("/pharmacies", protectSuperAdmin, getAllPharmacies);
router.get("/pharmacies/:id", protectSuperAdmin, getPharmacyById);
router.patch("/pharmacies/:id/status", protectSuperAdmin, updatePharmacyStatus);

// subscriptions/payments
router.get("/subscriptions", protectSuperAdmin, getAllSubscriptions);
router.patch("/subscriptions/:pharmacyId/status", protectSuperAdmin, updateSubscriptionStatus);
router.post("/subscriptions/:pharmacyId/extend", protectSuperAdmin, extendSubscription);
router.post("/pharmacies/:id/extend-subscription", protectSuperAdmin, (req, res, next) => { req.params.pharmacyId = req.params.id; return extendSubscription(req, res, next); });
router.get("/payments", protectSuperAdmin, getPayments);

// plans
router.get("/plans", protectSuperAdmin, getPlans);
router.post("/plans", protectSuperAdmin, createPlan);
router.patch("/plans/:id", protectSuperAdmin, updatePlan);
router.delete("/plans/:id", protectSuperAdmin, deletePlan);

// platform users (pharmacy admins)
router.get("/users/summary", protectSuperAdmin, getPlatformUsersSummary);
router.get("/users", protectSuperAdmin, getAllAdmins);
router.get("/users/:id", protectSuperAdmin, getAdminById);
router.patch("/users/:id/status", protectSuperAdmin, updateAdminStatus);

// settings / audit
router.get("/settings", protectSuperAdmin, getPlatformSettings);
router.patch("/settings", protectSuperAdmin, updatePlatformSettings);
router.get("/audit-logs", protectSuperAdmin, getAuditLogs);

export default router;
