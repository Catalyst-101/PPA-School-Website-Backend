const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const contactRoutes = require("./routes/contactRoutes");
const faqRoutes = require("./routes/faqRoutes");
const miscellaneousRoutes = require("./routes/miscellaneousRoutes");
const aboutRoutes = require("./routes/aboutRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
    })
    .catch((err) => {
        console.log(err);
    });

// Routes
app.use("/api/contact", contactRoutes);
app.use("/api/miscellaneous", miscellaneousRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api/about", aboutRoutes);

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});