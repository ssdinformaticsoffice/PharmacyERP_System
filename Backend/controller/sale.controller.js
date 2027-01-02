import Sale from "../modules/sale.model.js";
import Invoice from "../modules/invoice.model.js";
import Medicine from "../modules/medicine.model.js";
import Customer from "../modules/customer.model.js";
import Pharmacy from "../modules/pharmacy.model.js";

export const getSales = async (req, res) => {
  const sales = await Sale.find({ pharmacyId: req.pharmacyId }).sort({ date: -1 });
  return res.status(200).json({ success: true, count: sales.length, data: sales });
};

export const getSale = async (req, res) => {
  const sale = await Sale.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!sale) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: sale });
};

const generateInvoiceNumber = async (pharmacyId) => {
  const pharmacy = await Pharmacy.findById(pharmacyId);
  const prefix = pharmacy?.website?.invoicePrefix || "INV-";
  const count = await Sale.countDocuments({ pharmacyId }) + 1;
  const candidate = `${prefix}${new Date().getFullYear()}-${String(1000 + count)}`;
  const exists = await Sale.findOne({ pharmacyId, invoiceNumber: candidate });
  return exists ? `${candidate}-${Date.now().toString().slice(-4)}` : candidate;
};

export const createSale = async (req, res) => {
  const { customerId, items = [], gst = 0, discount = 0, paymentMode = "Cash", paymentStatus } = req.body;
  const pharmacyId = req.pharmacyId;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "At least one sale item is required",
    });
  }

  const normalizedItems = items.map((item) => ({
    ...item,
    medicineId: item.medicineId || item.id || item._id,
    qty: Number(item.qty ?? item.quantity ?? 0),
    price: item.price ?? item.mrp ?? item.sellingPrice,
  }));

  let customer = null;
  if (customerId) {
    customer = await Customer.findOne({ _id: customerId, pharmacyId });
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found for this pharmacy" });
    }
  }

  for (const item of normalizedItems) {
    if (!item.medicineId || !item.qty || item.qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Each item must include a valid medicineId and qty",
      });
    }
    const medicine = await Medicine.findOne({ _id: item.medicineId, pharmacyId });
    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: `Medicine not found for this pharmacy: ${item.medicineId}`,
      });
    }
    if (medicine.stock < Number(item.qty)) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${medicine.name}. Available: ${medicine.stock}`,
      });
    }
  }

  const computedItems = [];
  let subtotal = 0;
  let totalGst = 0;

  for (const item of normalizedItems) {
    const medicine = await Medicine.findById(item.medicineId);
    const qty = Number(item.qty);
    const price = Number(item.price ?? medicine.mrp);
    const itemGst = ((Number(item.gst ?? medicine.gst ?? 0)) * qty * price) / 100;
    const lineTotal = qty * price;

    computedItems.push({
      medicineId: medicine._id,
      name: medicine.name,
      batch: medicine.batch,
      qty,
      price,
      gst: Number(item.gst ?? medicine.gst ?? 0),
      total: lineTotal,
    });
    subtotal += lineTotal;
    totalGst += itemGst;
  }

  const effectiveGst = totalGst || Number(gst);
  const effectiveDiscount = Number(discount);
  const total = Math.max(0, subtotal + effectiveGst - effectiveDiscount);
  const finalPaymentStatus = paymentStatus || (paymentMode === "Credit" ? "Pending" : "Paid");
  const invoiceNumber = req.body.invoiceNumber || (await generateInvoiceNumber(pharmacyId));

  const sale = await Sale.create({
    pharmacyId,
    customerId: customer?._id,
    customerName: customer?.name || req.body.customerName || "Walk-in Customer",
    customerPhone: customer?.phone || req.body.customerPhone || "",
    invoiceNumber,
    date: req.body.date || new Date(),
    items: computedItems,
    subtotal,
    gst: effectiveGst,
    discount: effectiveDiscount,
    total,
    paymentMode,
    paymentStatus: finalPaymentStatus,
  });

  for (const item of computedItems) {
    await Medicine.findByIdAndUpdate(item.medicineId, {
      $inc: { stock: -item.qty },
    });
  }

  if (customer) {
    customer.visits += 1;
    customer.totalSpent += total;
    if (finalPaymentStatus === "Pending") {
      customer.pendingDue += total;
    }
    customer.lastVisit = new Date();
    await customer.save();
  }

  const pharmacy = await Pharmacy.findById(pharmacyId);
  const invoice = await Invoice.create({
    pharmacyId,
    saleId: sale._id,
    invoiceNumber: sale.invoiceNumber,
    date: sale.date,
    customerId: customer?._id,
    customerName: sale.customerName,
    customerPhone: sale.customerPhone,
    items: computedItems,
    subtotal: sale.subtotal,
    gst: sale.gst,
    discount: sale.discount,
    total: sale.total,
    paymentMode: sale.paymentMode,
    status: sale.paymentStatus,
    pharmacySnapshot: {
      name: pharmacy.name,
      address: pharmacy.address,
      gstNumber: pharmacy.gstNumber,
      drugLicense: pharmacy.drugLicense,
      phone: pharmacy.phone,
    },
  });

  return res.status(201).json({
    success: true,
    message: "Sale recorded, stock updated and invoice generated",
    data: sale,
    invoice,
  });
};

export const getInvoices = async (req, res) => {
  const query = Invoice.find({ pharmacyId: req.pharmacyId }).sort({ date: -1 });
  if (req.query.search?.trim()) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.or([{ invoiceNumber: regex }, { customerName: regex }]);
  }
  const invoices = await query;
  return res.status(200).json({ success: true, count: invoices.length, data: invoices });
};

export const getInvoice = async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!invoice) {
    return res.status(404).json({ success: false, message: "Invoice not found" });
  }
  return res.status(200).json({ success: true, data: invoice });
};

export const deleteSale = async (req, res) => {
  const sale = await Sale.findOne({ _id: req.params.id, pharmacyId: req.pharmacyId });
  if (!sale) {
    return res.status(404).json({ success: false, message: "Sale not found" });
  }

  for (const item of sale.items) {
    await Medicine.findByIdAndUpdate(item.medicineId, {
      $inc: { stock: item.qty },
    });
  }

  if (sale.customerId) {
    await Customer.findByIdAndUpdate(sale.customerId, {
      $inc: { visits: -1, totalSpent: -sale.total },
    });
  }

  await Invoice.deleteOne({ pharmacyId: req.pharmacyId, saleId: sale._id });
  await sale.deleteOne();

  return res.status(200).json({ success: true, message: "Sale deleted, stock and invoice reverted" });
};
