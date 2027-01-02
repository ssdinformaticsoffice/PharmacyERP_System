import Medicine from "../modules/medicine.model.js";
import { createCrudController } from "../utils/crudFactory.js";

const base = createCrudController(Medicine, {
  searchFields: ["name", "brand", "category", "batch", "rack"],
  defaultSort: { name: 1 },
  populate: ["categoryId"],
});

export const getMedicines = base.getAll;
export const getMedicine = base.getOne;
export const createMedicine = base.create;
export const updateMedicine = base.update;
export const deleteMedicine = base.remove;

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
