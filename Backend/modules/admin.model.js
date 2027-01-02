import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true },
    avatar: { type: String, default: "" },
    password: { type: String, required: true, select: false },
    role: { type: String, default: "admin", enum: ["admin"] },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

adminSchema.index({ pharmacyId: 1 }, { unique: true });
adminSchema.index({ email: 1 }, { unique: true });

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
