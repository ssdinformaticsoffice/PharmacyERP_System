import mongoose from "mongoose";

const superAdminAuditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "SuperAdmin" },
    actorName: { type: String, default: "System" },
    action: { type: String, required: true, trim: true },
    target: { type: String, default: "", trim: true },
    severity: { type: String, enum: ["Info", "Warning", "Success"], default: "Info" },
    ip: { type: String, default: "" },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

superAdminAuditLogSchema.index({ createdAt: -1 });

const SuperAdminAuditLog = mongoose.model("SuperAdminAuditLog", superAdminAuditLogSchema);
export default SuperAdminAuditLog;
