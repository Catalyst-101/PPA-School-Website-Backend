const express = require("express");
const About = require("../models/about");

const router = express.Router();

// Get About data
router.get("/get", async (req, res) => {
    try {
        const aboutData = await About.findOne();

        res.status(200).json({
            success: true,
            message: "About data fetched successfully",
            data: aboutData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update About data
router.put("/update", async (req, res) => {
    try {
        const aboutData = await About.findOneAndUpdate(
            {},
            { $set: req.body },
            { upsert: true }
        );

        res.status(200).json({
            success: true,
            message: "About data updated successfully",
            data: aboutData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;