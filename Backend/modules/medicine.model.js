import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    name: { type: String, required: true, trim: true },
    brand: { type: String, default: "", trim: true },
    salt: { type: String, default: "", trim: true },
    category: { type: String, default: "General", trim: true },
    batch: { type: String, default: "", trim: true },
    expiry: { type: String, default: "", trim: true },
    stock: { type: Number, default: 0, min: 0 },
    minStock: { type: Number, default: 10, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    purchasePrice: { type: Number, default: 0, min: 0 },
    gst: { type: Number, default: 12, min: 0, max: 100 },
    rack: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    image: { type: String, default: "", trim: true },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

medicineSchema.index({ pharmacyId: 1, name: 1 });

const Medicine = mongoose.model("Medicine", medicineSchema);

export default Medicine;
