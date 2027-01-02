import mongoose from "mongoose";

const saleItemSchema = new mongoose.Schema(
  {
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },
    name: { type: String, required: true },
    batch: { type: String, default: "" },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    gst: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
      index: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },
    customerName: { type: String, default: "Walk-in Customer" },
    customerPhone: { type: String, default: "", trim: true },
    invoiceNumber: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
    items: { type: [saleItemSchema], required: true },
    subtotal: { type: Number, required: true, default: 0 },
    gst: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true, default: 0 },
    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Card", "Credit"],
      default: "Cash",
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending"],
      default: "Paid",
    },
  },
  { timestamps: true }
);

saleSchema.index({ pharmacyId: 1, invoiceNumber: 1 }, { unique: true });

const Sale = mongoose.model("Sale", saleSchema);

export default Sale;
