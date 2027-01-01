import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", lowercase: true, trim: true },
    address: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
    visits: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    pendingDue: { type: Number, default: 0 },
    lastVisit: { type: Date },
  },
  { timestamps: true }
);

customerSchema.index({ pharmacyId: 1, phone: 1 });

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
