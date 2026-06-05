const express = require("express");
const FeeStructure = require("../models/feeStructure");

const router = express.Router();

// Insert one fee structure doc
router.post("/add", async (req, res) => {
    try {

        const existingFee = await FeeStructure.findOne({
            class: req.body.class
        });

        // If same class already exists -> update it
        if (existingFee) {

            const updatedFee = await FeeStructure.findByIdAndUpdate(
                existingFee._id,
                req.body,
                {
                    new: true,
                    runValidators: true
                }
            );

            return res.status(200).json({
                success: true,
                message: "Fee structure updated successfully",
                data: updatedFee
            });
        }

        // Otherwise create new doc
        const fee = new FeeStructure(req.body);
        const savedFee = await fee.save();

        res.status(201).json({
            success: true,
            message: "Fee structure added successfully",
            data: savedFee
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get all fee structure docs
router.get("/get", async (req, res) => {
    try {
        const fees = await FeeStructure.find();

        res.status(200).json({
            success: true,
            data: fees
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update one fee structure doc
router.put("/update/:id", async (req, res) => {
    try {
        const updatedFee = await FeeStructure.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedFee) {
            return res.status(404).json({
                success: false,
                message: "Fee structure not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Fee structure updated successfully",
            data: updatedFee
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete one fee structure doc
router.delete("/delete/:id", async (req, res) => {
    try {
        const deletedFee = await FeeStructure.findByIdAndDelete(req.params.id);

        if (!deletedFee) {
            return res.status(404).json({
                success: false,
                message: "Fee structure not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Fee structure deleted successfully",
            data: deletedFee
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;