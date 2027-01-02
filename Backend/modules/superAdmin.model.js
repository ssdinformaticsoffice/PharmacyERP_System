
import mongoose from "mongoose";

const superAdminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            select: false,
        },

        role: {
            type: String,
            default: "superadmin",
            enum: ["superadmin"],
        },

        gender: {
            type: String,
            default: "Male",
            trim: true,
        },

        avatar: {
            type: String,
            default: "",
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        singleton: {
            type: String,
            default: "SUPER_ADMIN",
            immutable: true,
        },
    },
    {
        timestamps: true,
    }
);

// Unique indexes - defined only once
superAdminSchema.index({ email: 1 }, { unique: true });
superAdminSchema.index({ singleton: 1 }, { unique: true });

const SuperAdmin = mongoose.model("SuperAdmin", superAdminSchema);

export default SuperAdmin;
