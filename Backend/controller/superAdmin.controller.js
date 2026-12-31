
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
