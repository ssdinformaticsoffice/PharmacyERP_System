import mongoose from "mongoose";

const platformSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "global", unique: true },
    platformName: { type: String, default: "PharmaSmart" },
    supportEmail: { type: String, default: "admin@pharmasmart.io" },
    maintenanceMode: { type: Boolean, default: false },
    enforce2FAForTenantOwners: { type: Boolean, default: true },
    sessionTimeoutMinutes: { type: Number, default: 60 },
    invoicePrefix: { type: String, default: "INV-" },
    defaultCurrency: { type: String, default: "INR" },
  },
  { timestamps: true }
);

const PlatformSetting = mongoose.model("PlatformSetting", platformSettingSchema);
export default PlatformSetting;
