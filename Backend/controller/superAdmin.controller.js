
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import SuperAdmin from "../modules/superAdmin.model.js";

// CREATE SUPER ADMIN ------------------------------------
export const createSuperAdmin = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters",
            });
        }

        // Check if Super Admin already exists
        const existingSuperAdmin = await SuperAdmin.findOne({ singleton: "SUPER_ADMIN" });

        if (existingSuperAdmin) {
            return res.status(403).json({
                success: false,
                message: "Super Admin already exists. Only one is allowed.",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create Super Admin
        const superAdmin = await SuperAdmin.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim(),
            password: hashedPassword,
            role: "superadmin",
            isActive: true,
            singleton: "SUPER_ADMIN",
        });

        return res.status(201).json({
            success: true,
            message: "Super Admin created successfully",
            superAdmin: {
                id: superAdmin._id,
                name: superAdmin.name,
                email: superAdmin.email,
                role: superAdmin.role,
            },
        });

    } catch (error) {
        console.error("Create Super Admin Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};


// SUPER ADMIN LOGIN ------------------------------------
export const superAdminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const superAdmin = await SuperAdmin.findOne({
            email: email.toLowerCase().trim(),
        }).select("+password");

        if (!superAdmin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!superAdmin.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            superAdmin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            {
                id: superAdmin._id,
                role: superAdmin.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Super Admin login successful",
            token,
            superAdmin: {
                id: superAdmin._id,
                name: superAdmin.name,
                email: superAdmin.email,
                role: superAdmin.role,
            },
        });

    } catch (error) {
        console.error("Super Admin Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};


// GET SUPER ADMIN PROFILE ------------------------------
export const getSuperAdminProfile = async (req, res) => {
    try {
        const superAdmin = await SuperAdmin.findById(
            req.user.id
        ).select("-password");

        if (!superAdmin) {
            return res.status(404).json({
                success: false,
                message: "Super Admin not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            superAdmin,
        });

    } catch (error) {
        console.error("Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};
import Pharmacy from "../modules/pharmacy.model.js";
import Subscription from "../modules/subscription.model.js";
import Admin from "../modules/admin.model.js";
import Sale from "../modules/sale.model.js";
import Medicine from "../modules/medicine.model.js";

export const getAllPharmacies = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search?.trim()) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: regex }, { email: regex }, { subdomain: regex }, { ownerName: regex }];
  }

  const pharmacies = await Pharmacy.find(filter)
    .populate("subscription")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: pharmacies.length,
    data: pharmacies,
  });
};

export const getPharmacyById = async (req, res) => {
  const pharmacy = await Pharmacy.findById(req.params.id).populate("subscription");
  if (!pharmacy) {
    return res.status(404).json({ success: false, message: "Pharmacy not found" });
  }

  const [admin, medicineCount, saleCount] = await Promise.all([
    Admin.findOne({ pharmacyId: pharmacy._id }).select("-password"),
    Medicine.countDocuments({ pharmacyId: pharmacy._id }),
    Sale.countDocuments({ pharmacyId: pharmacy._id }),
  ]);

  return res.status(200).json({
    success: true,
    data: { pharmacy, admin, stats: { medicineCount, saleCount } },
  });
};

export const updatePharmacyStatus = async (req, res) => {
  const { status } = req.body;
  if (!["active", "suspended", "expired"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be active, suspended or expired",
    });
  }

  const pharmacy = await Pharmacy.findByIdAndUpdate(
    req.params.id,
    { status },
    { returnDocument: 'after', runValidators: true }
  );

  if (!pharmacy) {
    return res.status(404).json({ success: false, message: "Pharmacy not found" });
  }

  return res.status(200).json({
    success: true,
    message: `Pharmacy status updated to ${status}`,
    data: pharmacy,
  });
};

export const getAllSubscriptions = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.plan) filter.plan = req.query.plan;

  const subscriptions = await Subscription.find(filter)
    .populate("pharmacyId", "name email subdomain status")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: subscriptions.length,
    data: subscriptions,
  });
};

export const extendSubscription = async (req, res) => {
  const { days, plan } = req.body;
  const addDays = Number(days);

  if (!addDays || addDays <= 0) {
    return res.status(400).json({ success: false, message: "days must be a positive number" });
  }

  const subscription = await Subscription.findOne({ pharmacyId: req.params.id });
  if (!subscription) {
    return res.status(404).json({ success: false, message: "Subscription not found" });
  }

  if (plan && !["free_trial", "monthly", "yearly"].includes(plan)) {
    return res.status(400).json({ success: false, message: "Invalid plan" });
  }

  const baseDate =
    new Date(subscription.endDate) > new Date() ? new Date(subscription.endDate) : new Date();

  subscription.endDate = new Date(baseDate.getTime() + addDays * 24 * 60 * 60 * 1000);
  if (plan) subscription.plan = plan;
  subscription.status = "active";
  await subscription.save();

  await Pharmacy.findByIdAndUpdate(req.params.id, { status: "active" });

  return res.status(200).json({
    success: true,
    message: "Subscription extended successfully",
    data: subscription,
  });
};

export const getSuperAdminStats = async (req, res) => {
  const [totalPharmacies, activePharmacies, suspendedPharmacies, activeSubscriptions, totalRevenue] =
    await Promise.all([
      Pharmacy.countDocuments(),
      Pharmacy.countDocuments({ status: "active" }),
      Pharmacy.countDocuments({ status: "suspended" }),
      Subscription.countDocuments({ status: "active" }),
      Subscription.aggregate([
        { $match: { paymentStatus: "verified" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalPharmacies,
      activePharmacies,
      suspendedPharmacies,
      activeSubscriptions,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
  });
};
