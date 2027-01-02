import { uploadImageBuffer } from "../config/cloudinary.js";

const uploadImage = async (req, res, folder) => {
  const result = await uploadImageBuffer(req.body, req.headers["content-type"], folder);
  return res.status(200).json({ success: true, data: result });
};

export const uploadMedicineImage = (req, res) =>
  uploadImage(req, res, `pharmacyerp/medicines/${req.pharmacyId}`);

export const uploadAdminProfileImage = (req, res) =>
  uploadImage(req, res, `pharmacyerp/admin-profiles/${req.admin.id}`);

export const uploadSuperAdminProfileImage = (req, res) =>
  uploadImage(req, res, `pharmacyerp/superadmin-profiles/${req.user.id}`);
