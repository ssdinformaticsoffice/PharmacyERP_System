import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    planType: { type: String, enum: ["free_trial", "monthly", "yearly"] },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    monthlyPrice: { type: Number, required: true, min: 0 },
    annualPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    durationDays: { type: Number, default: 30 },
    branchesLimit: { type: String, default: "" },
    usersLimit: { type: String, default: "" },
    storage: { type: String, default: "" },
    features: [{ type: String }],
    popular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Plan = mongoose.model("Plan", planSchema);
export default Plan;
