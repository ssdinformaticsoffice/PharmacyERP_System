import Purchase from "../modules/purchase.model.js";
import Supplier from "../modules/supplier.model.js";
import Medicine from "../modules/medicine.model.js";

export const getPurchases = async (req, res) => {
  const purchases = await Purchase.find({ pharmacyId: req.pharmacyId })
    .sort({ date: -1 })
    .populate(["supplierId"]);
  return res.status(200).json({ success: true, count: purchases.length, data: purchases });
};

export const getPurchase = async (req, res) => {
  const purchase = await Purchase.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  }).populate(["supplierId"]);
  if (!purchase) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: purchase });
};

export const createPurchase = async (req, res) => {
  const { supplierId, invoiceNumber, date, items = [], gst = 0, discount = 0, paymentStatus, notes } = req.body;
  const pharmacyId = req.pharmacyId;

  if (!supplierId || !invoiceNumber || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "supplierId, invoiceNumber and at least one item are required",
    });
  }

  const supplier = await Supplier.findOne({ _id: supplierId, pharmacyId });
  if (!supplier) {
    return res.status(404).json({ success: false, message: "Supplier not found for this pharmacy" });
  }

  const duplicate = await Purchase.findOne({ pharmacyId, invoiceNumber });
  if (duplicate) {
    return res.status(409).json({ success: false, message: "Purchase invoice number already exists" });
  }

  const computedItems = [];
  let subtotal = 0;
  let totalGst = 0;

  for (const item of items) {
    const medicine = await Medicine.findOne({ _id: item.medicineId, pharmacyId });
    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: `Medicine not found for this pharmacy: ${item.medicineId}`,
      });
    }

    const qty = Number(item.qty);
    const purchasePrice = Number(item.purchasePrice ?? medicine.purchasePrice ?? 0);
    if (!qty || qty <= 0) {
      return res.status(400).json({ success: false, message: "Item quantity must be positive" });
    }

    const lineTotal = qty * purchasePrice;
    const itemGst = ((Number(item.gst ?? medicine.gst ?? 0)) * lineTotal) / 100;

    computedItems.push({
      medicineId: medicine._id,
      name: medicine.name,
      batch: item.batch ?? medicine.batch,
      expiry: item.expiry ?? medicine.expiry,
      qty,
      purchasePrice,
      mrp: medicine.mrp,
      gst: Number(item.gst ?? medicine.gst ?? 0),
      total: lineTotal,
    });
    subtotal += lineTotal;
    totalGst += itemGst;
  }

  const purchase = await Purchase.create({
    pharmacyId,
    supplierId,
    invoiceNumber,
    date: date || new Date(),
    items: computedItems,
    subtotal,
    gst: totalGst || Number(gst),
    discount: Number(discount),
    total: Math.max(0, subtotal + (totalGst || Number(gst)) - Number(discount)),
    paymentStatus: paymentStatus || "paid",
    notes: notes || "",
    stockUpdated: true,
  });

  for (const item of computedItems) {
    await Medicine.findByIdAndUpdate(item.medicineId, {
      $inc: { stock: item.qty },
      $set: { purchasePrice: item.purchasePrice },
    });
  }

  return res.status(201).json({
    success: true,
    message: "Purchase recorded and stock updated",
    data: purchase,
  });
};

export const deletePurchase = async (req, res) => {
  const purchase = await Purchase.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });

  if (!purchase) {
    return res.status(404).json({ success: false, message: "Purchase not found" });
  }

  if (purchase.stockUpdated) {
    for (const item of purchase.items) {
      await Medicine.findByIdAndUpdate(item.medicineId, {
        $inc: { stock: -item.qty },
      });
    }
  }

  await purchase.deleteOne();
  return res.status(200).json({ success: true, message: "Purchase deleted and stock reverted" });
};
