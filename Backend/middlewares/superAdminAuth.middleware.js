
import jwt from "jsonwebtoken";
import SuperAdmin from "../modules/superAdmin.model.js";

export const protectSuperAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Super Admin access denied",
      });
    }

    const superAdmin = await SuperAdmin.findById(decoded.id);

    if (!superAdmin || !superAdmin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive Super Admin account",
      });
    }

    req.user = {
      id: superAdmin._id,
      role: superAdmin.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
