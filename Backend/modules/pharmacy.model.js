import mongoose from "mongoose";
import { generateSlug } from "../utils/generateSlug.js";

const pharmacySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    subdomain: { type: String, required: true, lowercase: true, trim: true },

    drugLicense: {
      type: String,
      trim: true,
      required: function () {
        return this.isRegistrationComplete;
      },
    },
    gstNumber: { type: String, default: "", trim: true },
    city: {
      type: String,
      trim: true,
      required: function () {
        return this.isRegistrationComplete;
      },
    },
    state: {
      type: String,
      trim: true,
      required: function () {
        return this.isRegistrationComplete;
      },
    },
    address: { type: String, default: "", trim: true },

    website: {
      name: { type: String, default: "", trim: true },
      logo: { type: String, default: "" },
      tagline: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
      shopMode: {
        type: String,
        enum: ["stock_only", "online_orders"],
        default: "stock_only",
      },
      invoicePrefix: { type: String, default: "INV-" },
      gstRate: { type: Number, default: 12 },
      isPublished: { type: Boolean, default: true },
    },

    pendingPassword: {
      type: String,
      select: false,
    },

    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
    },
    adminAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },

    status: {
      type: String,
      enum: ["draft", "pending_payment", "active", "suspended", "expired"],
      default: "draft",
    },
    isRegistrationComplete: { type: Boolean, default: false },
    registrationStep: { type: Number, default: 1, min: 1, max: 3 },
  },
  { timestamps: true }
);

pharmacySchema.pre("validate", async function () {
  if (this.subdomain) {
    this.subdomain = generateSlug(this.subdomain);
  }
});

pharmacySchema.index({ subdomain: 1 }, { unique: true });
pharmacySchema.index({ email: 1 }, { unique: true });
pharmacySchema.index({ phone: 1 }, { unique: true });

const Pharmacy = mongoose.model("Pharmacy", pharmacySchema);

export default Pharmacy;
