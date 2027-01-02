import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
      index: true,
    },
    saleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sale",
      required: true,
    },
    invoiceNumber: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },
    customerName: { type: String, default: "Walk-in Customer" },
    customerPhone: { type: String, default: "", trim: true },
    items: [
      {
        name: String,
        batch: { type: String, default: "" },
        qty: Number,
        price: Number,
        gst: { type: Number, default: 0 },
        total: Number,
      },
    ],
    subtotal: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paymentMode: { type: String, default: "Cash" },
    status: { type: String, enum: ["Paid", "Pending"], default: "Paid" },
    pharmacySnapshot: {
      name: String,
      address: String,
      gstNumber: String,
      drugLicense: String,
      phone: String,
    },
  },
  { timestamps: true }
);

invoiceSchema.index({ pharmacyId: 1, invoiceNumber: 1 }, { unique: true });

const Invoice = mongoose.model("Invoice", invoiceSchema);

export default Invoice;
