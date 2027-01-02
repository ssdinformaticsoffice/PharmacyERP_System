import Customer from "../modules/customer.model.js";

const searchFields = ["name", "phone", "email"];

export const getCustomers = async (req, res) => {
  const filter = { pharmacyId: req.pharmacyId };
  const search = req.query.search?.trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = searchFields.map((field) => ({ [field]: regex }));
  }
  const customers = await Customer.find(filter).sort({ createdAt: -1 });
  return res.status(200).json({ success: true, count: customers.length, data: customers });
};

export const getCustomer = async (req, res) => {
  const customer = await Customer.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!customer) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: customer });
};

export const createCustomer = async (req, res) => {
  const customer = await Customer.create({ ...req.body, pharmacyId: req.pharmacyId });
  return res.status(201).json({
    success: true,
    message: "Created successfully",
    data: customer,
  });
};

export const updateCustomer = async (req, res) => {
  const updates = { ...req.body };
  delete updates.pharmacyId;
  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, pharmacyId: req.pharmacyId },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );
  if (!customer) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Updated successfully",
    data: customer,
  });
};

export const deleteCustomer = async (req, res) => {
  const customer = await Customer.findOneAndDelete({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!customer) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Deleted successfully",
    data: customer,
  });
};
