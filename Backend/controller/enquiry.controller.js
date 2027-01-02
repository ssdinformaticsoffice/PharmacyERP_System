import Enquiry from "../modules/enquiry.model.js";
import Pharmacy from "../modules/pharmacy.model.js";

const searchFields = ["name", "phone", "email", "question"];

export const getEnquiries = async (req, res) => {
  const filter = { pharmacyId: req.pharmacyId };
  const search = req.query.search?.trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = searchFields.map((field) => ({ [field]: regex }));
  }
  const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });
  return res.status(200).json({ success: true, count: enquiries.length, data: enquiries });
};

export const getEnquiry = async (req, res) => {
  const enquiry = await Enquiry.findOne({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!enquiry) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({ success: true, data: enquiry });
};

export const updateEnquiry = async (req, res) => {
  const allowed = ["status", "notes"];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const doc = await Enquiry.findOneAndUpdate(
    { _id: req.params.id, pharmacyId: req.pharmacyId },
    { $set: updates },
    { returnDocument: "after", runValidators: true }
  );
  if (!doc) {
    return res.status(404).json({ success: false, message: "Enquiry not found" });
  }
  return res.status(200).json({ success: true, message: "Enquiry updated", data: doc });
};

export const deleteEnquiry = async (req, res) => {
  const enquiry = await Enquiry.findOneAndDelete({
    _id: req.params.id,
    pharmacyId: req.pharmacyId,
  });
  if (!enquiry) {
    return res.status(404).json({ success: false, message: "Record not found" });
  }
  return res.status(200).json({
    success: true,
    message: "Deleted successfully",
    data: enquiry,
  });
};

export const submitPublicEnquiry = async (req, res) => {
  const { subdomain, name, phone, email, question } = req.body;
  if (!name?.trim() || !phone?.trim() || !question?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Name, phone and question are required",
    });
  }

  const cleanSub = String(subdomain || "").toLowerCase().trim();
  const pharmacy = cleanSub
    ? await Pharmacy.findOne({ subdomain: cleanSub })
    : null;

  if (!pharmacy) {
    return res.status(404).json({ success: false, message: "Pharmacy website not found" });
  }

  const enquiry = await Enquiry.create({
    pharmacyId: pharmacy._id,
    subdomain: pharmacy.subdomain,
    name: name.trim(),
    phone: phone.trim(),
    email: (email || "").trim(),
    question: question.trim(),
  });

  return res.status(201).json({
    success: true,
    message: "Enquiry submitted successfully",
    data: enquiry,
  });
};
