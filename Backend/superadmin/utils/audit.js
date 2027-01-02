import SuperAdminAuditLog from "../models/superAdminAuditLog.model.js";

export const logSuperAdminAction = async (req, { action, target = "", severity = "Info", meta }) => {
  try {
    await SuperAdminAuditLog.create({
      actorId: req.user?.id,
      actorName: req.user?.name || "Super Admin",
      action,
      target,
      severity,
      ip: req.ip || req.headers["x-forwarded-for"] || "",
      meta,
    });
  } catch {
    // audit logging should not block the main action
  }
};
