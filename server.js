const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const contactRoutes = require("./routes/contactRoutes");
const faqRoutes = require("./routes/faqRoutes");
const miscellaneousRoutes = require("./routes/miscellaneousRoutes");
const mediaRoutes = require("./routes/mediaRoutes");
const feeStructureRoutes = require("./routes/feeStructureRoutes");
const transportRoutes = require("./routes/transportRoutes");
const adminRoutes = require("./routes/adminRoutes");
const seedAdmins = require("./seeders/adminSeeder");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploads folder statically so frontend can access the media files
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MongoDB Connection
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
        // Trigger auto-seeding
        seedAdmins();
    })
    .catch((err) => {
        console.log(err);
    });

// Routes
app.use("/api/contact", contactRoutes);
app.use("/api/miscellaneous", miscellaneousRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/fee-structures", feeStructureRoutes);
app.use("/api/transports", transportRoutes);
app.use("/api/admin", adminRoutes);

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});