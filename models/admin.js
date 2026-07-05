const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            default: ""
        },
        role: {
            type: String,
            enum: ["Super Admin", "Simple Admin"],
            required: true
        },
        status: {
            type: String,
            enum: ["active", "inactive", "unverified"],
            default: "active"
        },
        emailVerified: {
            type: Boolean,
            default: false
        },
        tempPassword: {
            type: Boolean,
            default: false
        },
        createdBy: {
            type: String,
            default: null
        },
        otpCode: {
            type: String,
            default: null
        },
        otpExpiresAt: {
            type: Date,
            default: null
        },
        lastOtpSentAt: {
            type: Date,
            default: null
        },
        otpAttempts: {
            type: Number,
            default: 0
        },
        tempPasswordPlain: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Admin", adminSchema);
