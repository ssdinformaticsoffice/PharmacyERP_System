import jwt from "jsonwebtoken";
import Admin from "../modules/admin.model.js";
import Pharmacy from "../modules/pharmacy.model.js";

export const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access denied",
      });
    }

    const admin = await Admin.findById(decoded.id);

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive Admin account",
      });
    }

    const pharmacy = await Pharmacy.findById(admin.pharmacyId);

    if (!pharmacy || !pharmacy.isRegistrationComplete) {
      return res.status(401).json({
        success: false,
        message: "Pharmacy account is not active",
      });
    }

    if (pharmacy.status === "suspended") {
      return res.status(403).json({
        success: false,
        message: "Your pharmacy account has been suspended",
      });
    }

    req.admin = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatar: admin.avatar || "",
    };
    req.pharmacyId = admin.pharmacyId;
    req.pharmacy = pharmacy;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default protectAdmin;
