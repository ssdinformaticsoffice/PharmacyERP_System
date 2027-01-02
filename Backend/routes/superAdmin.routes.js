
import express from "express";
import {
  createSuperAdmin,
  getSuperAdminProfile,
  superAdminLogin,
  getAllPharmacies,
  getPharmacyById,
  updatePharmacyStatus,
  getAllSubscriptions,
  extendSubscription,
  getSuperAdminStats,
} from "../controller/superAdmin.controller.js";
import { protectSuperAdmin } from "../middlewares/superAdminAuth.middleware.js";

const SuperAdminrouter = express.Router();

SuperAdminrouter.post("/create", createSuperAdmin);
SuperAdminrouter.post("/login", superAdminLogin);
SuperAdminrouter.get("/profile", protectSuperAdmin, getSuperAdminProfile);

SuperAdminrouter.get("/stats", protectSuperAdmin, getSuperAdminStats);
SuperAdminrouter.get("/pharmacies", protectSuperAdmin, getAllPharmacies);
SuperAdminrouter.get("/pharmacies/:id", protectSuperAdmin, getPharmacyById);
SuperAdminrouter.patch("/pharmacies/:id/status", protectSuperAdmin, updatePharmacyStatus);
SuperAdminrouter.post("/pharmacies/:id/extend-subscription", protectSuperAdmin, extendSubscription);
SuperAdminrouter.get("/subscriptions", protectSuperAdmin, getAllSubscriptions);

export default SuperAdminrouter;
