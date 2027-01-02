import Medicine from "../modules/medicine.model.js";

const searchFields = ["name", "brand", "category", "batch", "rack"];

export const getMedicines = async (req, res) => {
  const filter = { pharmacyId: req.pharmacyId };
  const search = req.query.search?.trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = searchFields.map((field) => ({ [field]: regex }));
  }
  const medicines = await Medicine.find(filter).sort({ name: 1 }).populate(["categoryId"]);
  return res.status(200).json({ success: true, count: medicines.length, data: medicines });
};

export const getMedicine = async (req, res) => {
  const medicine = await Medicine.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  }).populate(["categoryId"]);
  if (!medicine) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: medicine });
};

export const createMedicine = async (req, res) => {
  const medicine = await Medicine.create({ ...req.body, pharmacyId: req.pharmacyId });
  return res.status(201).json({
    success: true,
    message: "Created successfully",
    data: medicine,
  });
};

export const updateMedicine = async (req, res) => {
  const updates = { ...req.body };
  delete updates.pharmacyId;
  const medicine = await Medicine.findOneAndUpdate(
    { _id: req.params.id, pharmacyId: req.pharmacyId },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );
  if (!medicine) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Updated successfully",
    data: medicine,
  });
};

export const deleteMedicine = async (req, res) => {
  const medicine = await Medicine.findOneAndDelete({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!medicine) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Deleted successfully",
    data: medicine,
  });
};

export const adjustStock = async (req, res) => {
  const { quantity } = req.body;
  if (typeof quantity !== "number" || Number.isNaN(quantity)) {
    return res.status(400).json({
      success: false,
      message: "quantity must be a number",
    });
  }

  const medicine = await Medicine.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });

  if (!medicine) {
    return res.status(404).json({ success: false, message: "Medicine not found" });
  }

  const nextStock = medicine.stock + quantity;
  if (nextStock < 0) {
    return res.status(400).json({
      success: false,
      message: "Stock cannot go below 0",
    });
  }

  medicine.stock = nextStock;
  await medicine.save();

  return res.status(200).json({
    success: true,
    message: "Stock adjusted successfully",
    data: medicine,
  });
};
