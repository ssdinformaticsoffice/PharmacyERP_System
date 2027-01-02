import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "../../modules/superAdmin.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

const DEV_EMAIL = process.env.DEV_SUPER_ADMIN_EMAIL || "admin@pharmasmart.io";
const DEV_PASSWORD = process.env.DEV_SUPER_ADMIN_PASSWORD || "admin123";
const DEV_PHONE = process.env.DEFAULT_SUPER_ADMIN_PHONE || "+1 (415) 555-0192";

const signSuperAdminToken = (superAdmin) =>
  jwt.sign({ id: superAdmin._id, role: superAdmin.role, name: superAdmin.name }, process.env.JWT_SECRET, {
    expiresIn: process.env.SUPER_ADMIN_JWT_EXPIRES_IN || "1d",
  });

const serializeSuperAdmin = (superAdmin) => ({
  id: superAdmin._id,
  name: superAdmin.name,
  fullName: superAdmin.name,
  email: superAdmin.email,
  phone: superAdmin.phone,
  mobile: superAdmin.phone,
  gender: superAdmin.gender || "Male",
  avatar: superAdmin.avatar || "",
  role: "Super Admin",
  roleKey: superAdmin.role,
  status: superAdmin.isActive ? "Active" : "Suspended",
  isActive: superAdmin.isActive,
  adminId: "SA-0001",
  createdAt: superAdmin.createdAt,
});

export const createSuperAdmin = async (req, res) => {
  const { name, email, phone, password, gender } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "name, email and password are required" });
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
    phone: String(phone || DEV_PHONE).trim(),
    password: hashedPassword,
    gender: String(gender || "Male").trim(),
    role: "superadmin",
    isActive: true,
    singleton: "SUPER_ADMIN",
  });

  const token = signSuperAdminToken(superAdmin);
  await logSuperAdminAction(req, { action: "Super admin created", target: superAdmin.email, severity: "Success" });

  return res.status(201).json({
    success: true,
    message: "Super Admin created successfully",
    token,
    superAdmin: serializeSuperAdmin(superAdmin),
    profile: serializeSuperAdmin(superAdmin),
  });
};

export const superAdminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  let superAdmin = await SuperAdmin.findOne({ email: normalizedEmail }).select("+password");

  if (!superAdmin && process.env.NODE_ENV !== "production" && process.env.ALLOW_DEV_SUPER_ADMIN_BOOTSTRAP !== "false") {
    const count = await SuperAdmin.countDocuments();
    if (count === 0 && normalizedEmail === DEV_EMAIL.toLowerCase() && password === DEV_PASSWORD) {
      const hashedPassword = await bcrypt.hash(DEV_PASSWORD, 12);
      superAdmin = await SuperAdmin.create({
        name: "Dr. Aarav Mehta",
        email: DEV_EMAIL.toLowerCase(),
        phone: DEV_PHONE,
        password: hashedPassword,
        gender: "Male",
        role: "superadmin",
        isActive: true,
        singleton: "SUPER_ADMIN",
      });
    }
  }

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
    superAdmin: serializeSuperAdmin(superAdmin),
    profile: serializeSuperAdmin(superAdmin),
  });
};

export const getSuperAdminProfile = async (req, res) => {
  const superAdmin = await SuperAdmin.findById(req.user.id);
  if (!superAdmin) return res.status(404).json({ success: false, message: "Super Admin not found" });
  return res.status(200).json({ success: true, superAdmin: serializeSuperAdmin(superAdmin), profile: serializeSuperAdmin(superAdmin) });
};

export const updateSuperAdminProfile = async (req, res) => {
  const { name, fullName, email, phone, mobile, gender, avatar } = req.body;
  const updates = {};

  const nextName = fullName ?? name;
  if (nextName !== undefined) {
    if (!String(nextName).trim()) {
      return res.status(400).json({ success: false, message: "Full name cannot be empty" });
    }
    updates.name = String(nextName).trim();
  }

  if (email !== undefined) {
    const normalizedEmail = String(email).toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address" });
    }
    const duplicate = await SuperAdmin.findOne({ email: normalizedEmail, _id: { $ne: req.user.id } });
    if (duplicate) {
      return res.status(409).json({ success: false, message: "Email is already in use" });
    }
    updates.email = normalizedEmail;
  }

  const nextPhone = mobile ?? phone;
  if (nextPhone !== undefined) updates.phone = String(nextPhone).trim();
  if (gender !== undefined) updates.gender = String(gender).trim();
  if (avatar !== undefined) updates.avatar = typeof avatar === "string" ? avatar : "";

  const superAdmin = await SuperAdmin.findByIdAndUpdate(req.user.id, { $set: updates }, { returnDocument: 'after', runValidators: true });
  if (!superAdmin) return res.status(404).json({ success: false, message: "Super Admin not found" });
  await logSuperAdminAction(req, { action: "Updated super admin profile", target: superAdmin.email, severity: "Info" });
  return res.status(200).json({ success: true, message: "Profile updated", superAdmin: serializeSuperAdmin(superAdmin), profile: serializeSuperAdmin(superAdmin) });
};

export const changeSuperAdminPassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({ success: false, message: "All password fields are required" });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ success: false, message: "New password and confirm password do not match" });
  }

  const superAdmin = await SuperAdmin.findById(req.user.id).select("+password");
  if (!superAdmin) return res.status(404).json({ success: false, message: "Super Admin not found" });

  const isCurrentValid = await bcrypt.compare(currentPassword, superAdmin.password);
  if (!isCurrentValid) {
    return res.status(400).json({ success: false, message: "Current password is incorrect" });
  }

  superAdmin.password = await bcrypt.hash(newPassword, 12);
  await superAdmin.save();
  await logSuperAdminAction(req, { action: "Changed super admin password", target: superAdmin.email, severity: "Warning" });

  return res.status(200).json({ success: true, message: "Password changed successfully" });
};
