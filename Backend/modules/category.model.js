import mongoose from "mongoose";
import { generateSlug } from "../utils/generateSlug.js";

const categorySchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pharmacy",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, lowercase: true },
    description: { type: String, default: "", trim: true },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.pre("validate", async function () {
  if (this.name && !this.slug) {
    this.slug = generateSlug(this.name);
  }
});

categorySchema.index({ pharmacyId: 1, slug: 1 }, { unique: true });

const Category = mongoose.model("Category", categorySchema);

export default Category;
