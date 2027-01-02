import mongoose from "mongoose";

const purchaseItemSchema = new mongoose.Schema(
  {
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },
    name: { type: String, required: true },
    batch: { type: String, default: "" },
    expiry: { type: String, default: "" },
    qty: { type: Number, required: true, min: 1 },
    purchasePrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const purchaseSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
      index: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    invoiceNumber: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
    items: { type: [purchaseItemSchema], required: true },
    subtotal: { type: Number, required: true, default: 0 },
    gst: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["paid", "pending", "partial"],
      default: "paid",
    },
    notes: { type: String, default: "" },
    stockUpdated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

purchaseSchema.index({ pharmacyId: 1, invoiceNumber: 1 }, { unique: true });

const Purchase = mongoose.model("Purchase", purchaseSchema);

export default Purchase;
