import PlatformSetting from "../models/platformSetting.model.js";
import SuperAdminAuditLog from "../models/superAdminAuditLog.model.js";
import { logSuperAdminAction } from "../utils/audit.js";

export const getPlatformSettings = async (req, res) => {
  let settings = await PlatformSetting.findOne({ key: "global" });
  if (!settings) settings = await PlatformSetting.create({ key: "global" });
  return res.status(200).json({ success: true, data: settings });
};

export const updatePlatformSettings = async (req, res) => {
  const allowed = [
    "platformName", "supportEmail", "maintenanceMode", "enforce2FAForTenantOwners",
    "sessionTimeoutMinutes", "invoicePrefix", "defaultCurrency",
  ];
  const updates = {};
  for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];
  const settings = await PlatformSetting.findOneAndUpdate(
    { key: "global" },
    { $set: updates, $setOnInsert: { key: "global" } },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
  await logSuperAdminAction(req, { action: "Updated platform settings", target: "Platform Settings", severity: "Info", meta: updates });
  return res.status(200).json({ success: true, message: "Settings updated", data: settings });
};

export const getAuditLogs = async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 200);
  const logs = await SuperAdminAuditLog.find().sort({ createdAt: -1 }).limit(limit);
  return res.status(200).json({ success: true, count: logs.length, data: logs });
};
