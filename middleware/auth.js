const jwt = require("jsonwebtoken");
const Admin = require("../models/admin");

const auth = async (req, res, next) => {
    try {
        const authHeader = req.header("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided, authorization denied"
            });
        }

        const token = authHeader.replace("Bearer ", "");
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret_key");
        
        const admin = await Admin.findById(decoded.id);
        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "User not found, authorization denied"
            });
        }

        if (admin.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is deactivated. Please contact Super Admin."
            });
        }

        req.admin = admin;
        req.token = token;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Token is not valid"
        });
    }
};

const requireSuperAdmin = (req, res, next) => {
    if (!req.admin || req.admin.role !== "Super Admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Super Admin privileges required."
        });
    }
    next();
};

module.exports = {
    auth,
    requireSuperAdmin
};
