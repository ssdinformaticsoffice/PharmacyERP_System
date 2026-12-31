
import express from "express";
import { createSuperAdmin, getSuperAdminProfile, superAdminLogin } from "../controller/superAdmin.controller.js";
import { protectSuperAdmin } from "../middlewares/superAdminAuth.middleware.js";

const SuperAdminrouter = express.Router();

SuperAdminrouter.post("/create", createSuperAdmin);
SuperAdminrouter.post("/login", superAdminLogin);
SuperAdminrouter.get("/profile", protectSuperAdmin, getSuperAdminProfile);

export default SuperAdminrouter;
