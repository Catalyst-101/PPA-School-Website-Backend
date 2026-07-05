const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/admin");
const { auth, requireSuperAdmin } = require("../middleware/auth");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

// Helper to generate 6-digit numeric OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper to generate a random 8-character temporary password
const generateTempPassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let pass = "";
    for (let i = 0; i < 10; i++) {
        pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
};

// ========== AUTH ROUTES ==========

// Login Admin (supports email/username)
router.post("/login", async (req, res) => {
    try {
        const { usernameOrEmail, password, rememberMe } = req.body;

        if (!usernameOrEmail || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter all fields"
            });
        }

        // Find admin by email or username
        const normalized = usernameOrEmail.toLowerCase().trim();
        const admin = await Admin.findOne({
            $or: [{ email: normalized }, { username: normalized }]
        });

        if (!admin) {
            return res.status(400).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        // Check active status
        if (admin.status !== "active") {
            if (admin.status === "unverified") {
                return res.status(403).json({
                    success: false,
                    message: "Your account is unverified. Please activate it first using the OTP sent to your email."
                });
            }
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact Super Admin."
            });
        }

        // Check email verification
        if (!admin.emailVerified) {
            // Generate OTP for verification
            const otp = generateOTP();
            admin.otpCode = otp;
            admin.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry
            await admin.save();

            // Send Email OTP
            await sendEmail({
                to: admin.email,
                subject: "Pen & Page Admin - Verify Your Email",
                html: `
                    <div style="font-family: 'Work Sans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e3e4;">
                        <h2 style="font-family: 'Noto Serif', serif; color: #00113a; text-align: center;">Verify Your Admin Account</h2>
                        <p>Hello ${admin.name},</p>
                        <p>Thank you for logging in. Since this is your first time, or your email has not been verified yet, please use the following One-Time Password (OTP) to verify your email:</p>
                        <div style="background-color: #f3f4f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #00113a; margin: 20px 0;">
                            ${otp}
                        </div>
                        <p style="font-size: 12px; color: #757682;">This OTP will expire in 15 minutes. If you did not request this, please contact the IT Administrator immediately.</p>
                    </div>
                `
            });

            return res.status(403).json({
                success: false,
                emailVerified: false,
                email: admin.email,
                message: "Email is not verified. An OTP has been sent to your email."
            });
        }

        // Generate JWT token
        const payload = { id: admin._id };
        const token = jwt.sign(payload, process.env.JWT_SECRET || "fallback_secret_key", {
            expiresIn: rememberMe ? "30d" : "1d"
        });

        res.status(200).json({
            success: true,
            token,
            user: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                username: admin.username,
                role: admin.role,
                status: admin.status,
                emailVerified: admin.emailVerified,
                tempPassword: admin.tempPassword
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Forgot Password OTP Request
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email address"
            });
        }

        const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin account with this email does not exist"
            });
        }

        // Check rate limit (60 seconds cooldown)
        if (admin.lastOtpSentAt && Date.now() - admin.lastOtpSentAt.getTime() < 60 * 1000) {
            const remaining = Math.ceil((60 * 1000 - (Date.now() - admin.lastOtpSentAt.getTime())) / 1000);
            return res.status(429).json({
                success: false,
                message: `Please wait ${remaining} seconds before requesting a new OTP.`
            });
        }

        // Generate OTP
        const otp = generateOTP();
        admin.otpCode = otp;
        admin.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
        admin.lastOtpSentAt = new Date();
        admin.otpAttempts = 0; // reset attempts
        await admin.save();

        // Send Email
        await sendEmail({
            to: admin.email,
            subject: "Pen & Page Admin - Password Recovery OTP",
            html: `
                <div style="font-family: 'Work Sans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e3e4;">
                    <h2 style="font-family: 'Noto Serif', serif; color: #00113a; text-align: center;">Reset Your Password</h2>
                    <p>Hello ${admin.name},</p>
                    <p>We received a request to reset your admin portal password. Use the following One-Time Password (OTP) to proceed with password recovery:</p>
                    <div style="background-color: #f3f4f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #00113a; margin: 20px 0;">
                        ${otp}
                    </div>
                    <p style="font-size: 12px; color: #757682;">This OTP will expire in 15 minutes. If you did not request this, please change your password immediately or report to Super Admin.</p>
                </div>
            `
        });

        res.status(200).json({
            success: true,
            message: "OTP sent to your email successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Verify OTP (handles both forgot password and first login verification)
router.post("/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP code are required"
            });
        }

        const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        // If OTP is already cleared or doesn't exist
        if (!admin.otpCode) {
            return res.status(400).json({
                success: false,
                message: "No active verification code found for this account. Please request a new OTP."
            });
        }

        // Check if retry attempts exceeded before validating
        if (admin.otpAttempts >= 5) {
            admin.otpCode = null;
            admin.otpExpiresAt = null;
            admin.otpAttempts = 0;
            await admin.save();
            return res.status(400).json({
                success: false,
                message: "Too many incorrect attempts. This OTP has been invalidated. Please request a new code."
            });
        }

        // Verify OTP code and expiry
        if (admin.otpCode !== otp || admin.otpExpiresAt < new Date()) {
            admin.otpAttempts = (admin.otpAttempts || 0) + 1;
            
            if (admin.otpAttempts >= 5) {
                admin.otpCode = null;
                admin.otpExpiresAt = null;
                admin.otpAttempts = 0;
                await admin.save();
                return res.status(400).json({
                    success: false,
                    message: "Too many incorrect attempts. This OTP has been invalidated. Please request a new code."
                });
            } else {
                await admin.save();
                return res.status(400).json({
                    success: false,
                    message: `Invalid or expired OTP. ${5 - admin.otpAttempts} attempts remaining.`
                });
            }
        }

        // Success: Clear OTP, reset attempts, set emailVerified to true
        admin.otpCode = null;
        admin.otpExpiresAt = null;
        admin.otpAttempts = 0;
        admin.emailVerified = true;
        
        // Activate account status if it was unverified
        if (admin.status === "unverified") {
            admin.status = "active";
        }
        
        await admin.save();

        // Issue a short-lived token for updating the password
        const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET || "fallback_secret_key", {
            expiresIn: "15m"
        });

        res.status(200).json({
            success: true,
            token,
            user: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                username: admin.username,
                role: admin.role,
                status: admin.status,
                emailVerified: admin.emailVerified,
                tempPassword: admin.tempPassword
            },
            message: "OTP verified successfully. You may now set your password."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Resend OTP
router.post("/resend-otp", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email address is required"
            });
        }

        const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        // Check rate limit (60 seconds cooldown)
        if (admin.lastOtpSentAt && Date.now() - admin.lastOtpSentAt.getTime() < 60 * 1000) {
            const remaining = Math.ceil((60 * 1000 - (Date.now() - admin.lastOtpSentAt.getTime())) / 1000);
            return res.status(429).json({
                success: false,
                message: `Please wait ${remaining} seconds before requesting a new OTP.`
            });
        }

        // Generate OTP
        const otp = generateOTP();
        admin.otpCode = otp;
        admin.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
        admin.lastOtpSentAt = new Date();
        admin.otpAttempts = 0; // reset attempts on resend
        await admin.save();

        // Send Email
        await sendEmail({
            to: admin.email,
            subject: "Pen & Page Admin - New Verification OTP",
            html: `
                <div style="font-family: 'Work Sans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e3e4;">
                    <h2 style="font-family: 'Noto Serif', serif; color: #00113a; text-align: center;">New Verification OTP</h2>
                    <p>Hello ${admin.name},</p>
                    <p>Here is your new verification code. Use it to complete email verification or password reset:</p>
                    <div style="background-color: #f3f4f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #00113a; margin: 20px 0;">
                        ${otp}
                    </div>
                    <p style="font-size: 12px; color: #757682;">This code will expire in 15 minutes.</p>
                </div>
            `
        });

        res.status(200).json({
            success: true,
            message: "OTP resent successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Reset Password (using short-lived token from verify-otp, or standard authorized session)
router.post("/reset-password", auth, async (req, res) => {
    try {
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }

        const admin = await Admin.findById(req.admin._id);
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        // Update password and clear temp flag
        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash(password, salt);
        admin.tempPassword = false;
        await admin.save();

        res.status(200).json({
            success: true,
            message: "Password has been reset successfully. Please log in with your new password."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ========== PROFILE ROUTES ==========

// Get Profile details
router.get("/profile", auth, async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            data: {
                id: req.admin._id,
                name: req.admin.name,
                email: req.admin.email,
                username: req.admin.username,
                phone: req.admin.phone,
                role: req.admin.role,
                status: req.admin.status,
                emailVerified: req.admin.emailVerified,
                tempPassword: req.admin.tempPassword
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update Profile
router.put("/profile", auth, async (req, res) => {
    try {
        const { name, username, phone } = req.body;

        if (!name || !username || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, username and phone number are required"
            });
        }

        const normalizedUsername = username.toLowerCase().trim();

        // Check if username is taken by another admin
        const existing = await Admin.findOne({
            username: normalizedUsername,
            _id: { $ne: req.admin._id }
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Username is already taken"
            });
        }

        // Format phone number
        let formattedPhone = phone.trim();
        if (!formattedPhone.startsWith("+")) {
            if (formattedPhone.startsWith("0")) {
                formattedPhone = "+92" + formattedPhone.slice(1);
            } else {
                formattedPhone = "+92" + formattedPhone;
            }
        }

        const admin = await Admin.findById(req.admin._id);
        admin.name = name;
        admin.username = normalizedUsername;
        admin.phone = formattedPhone;
        const updated = await admin.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: {
                id: updated._id,
                name: updated.name,
                email: updated.email,
                username: updated.username,
                phone: updated.phone,
                role: updated.role,
                status: updated.status,
                emailVerified: updated.emailVerified,
                tempPassword: updated.tempPassword
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Change current password
router.put("/change-password", auth, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Both old and new passwords are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long"
            });
        }

        const admin = await Admin.findById(req.admin._id);

        const isMatch = await bcrypt.compare(oldPassword, admin.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Incorrect current password"
            });
        }

        // Save new password
        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash(newPassword, salt);
        admin.tempPassword = false; // Clear temporary password if active
        await admin.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ========== SUPER ADMIN MANAGEMENT ROUTES ==========

// List all admins (Super Admin only)
router.get("/manage/list", auth, requireSuperAdmin, async (req, res) => {
    try {
        const admins = await Admin.find().select("-password");
        res.status(200).json({
            success: true,
            data: admins
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create Admin (Super Admin only)
router.post("/manage/create", auth, requireSuperAdmin, async (req, res) => {
    try {
        const { name, email, role, phone } = req.body;

        if (!name || !email || !role || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, email, role and phone number are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Check if email already registered
        const existingEmail = await Admin.findOne({ email: normalizedEmail });
        if (existingEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // Format phone number
        let formattedPhone = phone.trim();
        if (!formattedPhone.startsWith("+")) {
            if (formattedPhone.startsWith("0")) {
                formattedPhone = "+92" + formattedPhone.slice(1);
            } else {
                formattedPhone = "+92" + formattedPhone;
            }
        }

        // Generate username from email prefix
        const emailPrefix = normalizedEmail.split("@")[0].replace(/[^a-zA-Z0-9]/g, "");
        let generatedUsername = emailPrefix;
        let isTaken = true;
        let counter = 0;

        while (isTaken) {
            const checkName = counter === 0 ? generatedUsername : `${generatedUsername}${counter}`;
            const exists = await Admin.findOne({ username: checkName });
            if (!exists) {
                generatedUsername = checkName;
                isTaken = false;
            } else {
                counter++;
            }
        }

        // Generate a highly secure random temporary password (never emailed to the admin)
        const tempPasswordVal = generateTempPassword();
        const otpCode = generateOTP();
        const otpExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours for verification

        // Hash temp password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(tempPasswordVal, salt);

        // Create Admin
        const newAdmin = new Admin({
            name,
            email: normalizedEmail,
            username: generatedUsername,
            password: hashedPassword,
            role,
            phone: formattedPhone,
            emailVerified: false,
            status: "unverified",
            tempPassword: true,
            createdBy: req.admin.name,
            otpCode,
            otpExpiresAt,
            lastOtpSentAt: new Date(),
            otpAttempts: 0
        });

        const savedAdmin = await newAdmin.save();

        // Send Verification Email
        await sendEmail({
            to: normalizedEmail,
            subject: "Verify Your Pen & Page Admin Account",
            html: `
                <div style="font-family: 'Work Sans', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e3e4;">
                    <h2 style="font-family: 'Noto Serif', serif; color: #00113a; text-align: center;">Welcome to Pen & Page!</h2>
                    <p>Hello ${name},</p>
                    <p>An administrative account has been created for you on the Pen & Page portal by <strong>${req.admin.name}</strong>.</p>
                    <p>Before you can log in, you must verify your email address and set your password. Please use the following One-Time Password (OTP) code:</p>
                    
                    <div style="background-color: #f3f4f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #00113a; margin: 20px 0;">
                        ${otpCode}
                    </div>

                    <p>This code will expire in 24 hours. After verifying, you will be prompted to set your secure password.</p>
                    <p style="font-size: 12px; color: #757682; margin-top: 30px;">If you have any questions, please contact the IT department.</p>
                </div>
            `
        });

        res.status(201).json({
            success: true,
            message: "Admin created successfully. Verification code sent via email.",
            otp: otpCode,
            tempPassword: "(None - Activation Required)",
            data: {
                id: savedAdmin._id,
                name: savedAdmin.name,
                email: savedAdmin.email,
                username: savedAdmin.username,
                role: savedAdmin.role,
                status: savedAdmin.status,
                emailVerified: savedAdmin.emailVerified,
                tempPassword: savedAdmin.tempPassword
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update Admin (Super Admin only)
router.put("/manage/update/:id", auth, requireSuperAdmin, async (req, res) => {
    try {
        const { name, role, phone, username } = req.body;
        const { id } = req.params;

        if (!name || !role || !username || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, role, username and phone number are required"
            });
        }

        const normalizedUsername = username.toLowerCase().trim();

        // Check if username is taken by another admin
        const usernameExists = await Admin.findOne({
            username: normalizedUsername,
            _id: { $ne: id }
        });

        if (usernameExists) {
            return res.status(400).json({
                success: false,
                message: "Username is already taken"
            });
        }

        // Format phone number
        let formattedPhone = phone.trim();
        if (!formattedPhone.startsWith("+")) {
            if (formattedPhone.startsWith("0")) {
                formattedPhone = "+92" + formattedPhone.slice(1);
            } else {
                formattedPhone = "+92" + formattedPhone;
            }
        }

        const admin = await Admin.findById(id);
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        admin.name = name;
        admin.role = role;
        admin.phone = formattedPhone;
        admin.username = normalizedUsername;
        
        const updated = await admin.save();

        res.status(200).json({
            success: true,
            message: "Admin updated successfully",
            data: {
                id: updated._id,
                name: updated.name,
                email: updated.email,
                username: updated.username,
                role: updated.role,
                status: updated.status,
                emailVerified: updated.emailVerified,
                tempPassword: updated.tempPassword
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete Admin (Super Admin only)
router.delete("/manage/delete/:id", auth, requireSuperAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Block deleting yourself
        if (id === req.admin._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        const deleted = await Admin.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Admin deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Toggle Admin Status (Super Admin only)
router.put("/manage/toggle-status/:id", auth, requireSuperAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Block deactivating yourself
        if (id === req.admin._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot change your own status"
            });
        }

        const admin = await Admin.findById(id);
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        admin.status = admin.status === "active" ? "inactive" : "active";
        const updated = await admin.save();

        res.status(200).json({
            success: true,
            message: `Admin account has been ${updated.status === "active" ? "activated" : "deactivated"} successfully`,
            data: {
                id: updated._id,
                name: updated.name,
                email: updated.email,
                username: updated.username,
                role: updated.role,
                status: updated.status,
                emailVerified: updated.emailVerified
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
