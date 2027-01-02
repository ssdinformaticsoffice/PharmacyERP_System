import Category from "../modules/category.model.js";

const searchFields = ["name", "description"];

export const getCategories = async (req, res) => {
  const filter = { pharmacyId: req.pharmacyId };
  const search = req.query.search?.trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = searchFields.map((field) => ({ [field]: regex }));
  }
  const categories = await Category.find(filter).sort({ name: 1 });
  return res.status(200).json({ success: true, count: categories.length, data: categories });
};

export const getCategory = async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!category) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: category });
};

export const createCategory = async (req, res) => {
  const category = await Category.create({ ...req.body, pharmacyId: req.pharmacyId });
  return res.status(201).json({
    success: true,
    message: "Created successfully",
    data: category,
  });
};

export const updateCategory = async (req, res) => {
  const updates = { ...req.body };
  delete updates.pharmacyId;
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, pharmacyId: req.pharmacyId },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );
  if (!category) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Updated successfully",
    data: category,
  });
};

export const deleteCategory = async (req, res) => {
  const category = await Category.findOneAndDelete({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!category) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Deleted successfully",
    data: category,
  });
};
