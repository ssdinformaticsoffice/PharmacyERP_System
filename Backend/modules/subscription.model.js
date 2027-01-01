import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
    },
    plan: {
      type: String,
      enum: ["free_trial", "monthly", "yearly"],
      required: true,
    },
    amount: { type: Number, required: true, default: 0 },
    currency: { type: String, default: "INR" },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true },

    status: {
      type: String,
      enum: ["pending", "active", "expired", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["not_required", "pending", "verified", "failed"],
      default: "pending",
    },
    paymentId: { type: String, default: "" },
    paymentGateway: { type: String, default: "" },
    verifiedAt: { type: Date },

    renewalHistory: [
      {
        plan: String,
        amount: Number,
        startDate: Date,
        endDate: Date,
        paymentId: String,
        renewedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

subscriptionSchema.methods.isActiveNow = function () {
  return this.status === "active" && new Date(this.endDate) > new Date();
};

subscriptionSchema.index({ pharmacyId: 1 }, { unique: true });

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
