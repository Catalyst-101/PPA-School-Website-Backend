const express = require("express");
const Miscellaneous = require("../models/miscellaneous");

const router = express.Router();

// Get Miscellaneous Data
router.get("/get", async (req, res) => {
    try {
        const miscellaneousData = await Miscellaneous.findOne();
        res.status(200).json({
            success: true,
            message: "Miscellaneous data fetched successfully",
            data: miscellaneousData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update miscellaneous data by ID
router.put("/update", async (req, res) => {
    try {
        const { phone, whatsapp, address, email, instagram, facebook, twitter } = req.body;

        const updatedMiscellaneous = await Miscellaneous.updateOne(
            {},
            { phone, whatsapp, address, email, instagram, facebook, twitter }, { upsert: true }
        );

        res.status(200).json({
            success: true,
            message: "Miscellaneous data updated successfully",
            data: updatedMiscellaneous
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;


