import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "../../modules/superAdmin.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const signSuperAdminToken = (superAdmin) =>
  jwt.sign({ id: superAdmin._id, role: superAdmin.role, name: superAdmin.name }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

export const createSuperAdmin = async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ success: false, message: "name, email, phone and password are required" });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
  }

  const existingSuperAdmin = await SuperAdmin.findOne({ singleton: "SUPER_ADMIN" });
  if (existingSuperAdmin) {
    return res.status(403).json({ success: false, message: "Super Admin already exists. Only one is allowed." });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const superAdmin = await SuperAdmin.create({
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    phone: String(phone).trim(),
    password: hashedPassword,
    role: "superadmin",
    isActive: true,
    singleton: "SUPER_ADMIN",
  });

  return res.status(201).json({
    success: true,
    message: "Super Admin created successfully",
    superAdmin: { id: superAdmin._id, name: superAdmin.name, email: superAdmin.email, role: superAdmin.role },
  });
};

export const superAdminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  const superAdmin = await SuperAdmin.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  if (!superAdmin || !superAdmin.isActive) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const isPasswordValid = await bcrypt.compare(password, superAdmin.password);
  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const token = signSuperAdminToken(superAdmin);
  await logSuperAdminAction(req, { action: "Super admin logged in", target: superAdmin.email, severity: "Info" });

  return res.status(200).json({
    success: true,
    message: "Super Admin login successful",
    token,
    superAdmin: { id: superAdmin._id, name: superAdmin.name, email: superAdmin.email, role: superAdmin.role },
  });
};

export const getSuperAdminProfile = async (req, res) => {
  const superAdmin = await SuperAdmin.findById(req.user.id).select("-password");
  if (!superAdmin) return res.status(404).json({ success: false, message: "Super Admin not found" });
  return res.status(200).json({ success: true, superAdmin });
};

export const updateSuperAdminProfile = async (req, res) => {
  const { name, phone } = req.body;
  const superAdmin = await SuperAdmin.findByIdAndUpdate(
    req.user.id,
    { ...(name !== undefined ? { name: String(name).trim() } : {}), ...(phone !== undefined ? { phone: String(phone).trim() } : {}) },
    { new: true, runValidators: true }
  ).select("-password");
  if (!superAdmin) return res.status(404).json({ success: false, message: "Super Admin not found" });
  await logSuperAdminAction(req, { action: "Updated super admin profile", target: superAdmin.email, severity: "Info" });
  return res.status(200).json({ success: true, message: "Profile updated", superAdmin });
};
