const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/admin");

const seedAdmins = async () => {
    try {
        console.log("Checking admin collections for seeding...");

        // 1. Seed Super Admin
        const superEmail = "superadmin@school.com";
        let superAdmin = await Admin.findOne({ email: superEmail });

        if (!superAdmin) {
            console.log("Seeding Super Admin...");
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("SuperAdminPassword123!", salt);

            superAdmin = new Admin({
                name: "Super Admin",
                email: superEmail,
                username: "superadmin",
                password: hashedPassword,
                role: "Super Admin",
                status: "active",
                emailVerified: true,
                tempPassword: false,
                createdBy: "System Seeder"
            });
            await superAdmin.save();
            console.log("Super Admin seeded successfully! (superadmin@school.com / SuperAdminPassword123!)");
        } else {
            console.log("Super Admin already exists.");
        }

        // 2. Seed Simple Admin
        const simpleEmail = "simpleadmin@school.com";
        let simpleAdmin = await Admin.findOne({ email: simpleEmail });

        if (!simpleAdmin) {
            console.log("Seeding Simple Admin...");
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("SimpleAdminPassword123!", salt);

            simpleAdmin = new Admin({
                name: "Simple Admin",
                email: simpleEmail,
                username: "simpleadmin",
                password: hashedPassword,
                role: "Simple Admin",
                status: "active",
                emailVerified: true,
                tempPassword: false,
                createdBy: "System Seeder"
            });
            await simpleAdmin.save();
            console.log("Simple Admin seeded successfully! (simpleadmin@school.com / SimpleAdminPassword123!)");
        } else {
            console.log("Simple Admin already exists.");
        }

        console.log("Admin seeding completed.");
    } catch (error) {
        console.error("Error seeding admins:", error.message);
    }
};

// If run directly from the command line
if (require.main === module) {
    require("dotenv").config();
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ppas";
    mongoose
        .connect(mongoUri)
        .then(async () => {
            console.log("Connected to MongoDB for seeding...");
            await seedAdmins();
            mongoose.disconnect();
            console.log("Mongoose disconnected.");
            process.exit(0);
        })
        .catch((err) => {
            console.error("MongoDB connection error for seeding:", err);
            process.exit(1);
        });
}

module.exports = seedAdmins;
