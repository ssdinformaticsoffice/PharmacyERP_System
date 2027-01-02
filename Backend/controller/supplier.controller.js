import Supplier from "../modules/supplier.model.js";

const searchFields = ["name", "phone", "email", "gstNumber"];

export const getSuppliers = async (req, res) => {
  const filter = { pharmacyId: req.pharmacyId };
  const search = req.query.search?.trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = searchFields.map((field) => ({ [field]: regex }));
  }
  const suppliers = await Supplier.find(filter).sort({ name: 1 });
  return res.status(200).json({ success: true, count: suppliers.length, data: suppliers });
};

export const getSupplier = async (req, res) => {
  const supplier = await Supplier.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!supplier) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: supplier });
};

export const createSupplier = async (req, res) => {
  const supplier = await Supplier.create({ ...req.body, pharmacyId: req.pharmacyId });
  return res.status(201).json({
    success: true,
    message: "Created successfully",
    data: supplier,
  });
};

export const updateSupplier = async (req, res) => {
  const updates = { ...req.body };
  delete updates.pharmacyId;
  const supplier = await Supplier.findOneAndUpdate(
    { _id: req.params.id, pharmacyId: req.pharmacyId },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );
  if (!supplier) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Updated successfully",
    data: supplier,
  });
};

export const deleteSupplier = async (req, res) => {
  const supplier = await Supplier.findOneAndDelete({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!supplier) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Deleted successfully",
    data: supplier,
  });
};
