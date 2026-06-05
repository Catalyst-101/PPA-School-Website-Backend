const express = require("express");
const Transport = require("../models/transport");

const router = express.Router();

// Add transport
router.post("/add", async (req, res) => {
    try {

        const existingTransport = await Transport.findOne({
            title: req.body.title
        });

        // If already exists -> update it
        if (existingTransport) {

            const updatedTransport = await Transport.findByIdAndUpdate(
                existingTransport._id,
                req.body,
                {
                    new: true,
                    runValidators: true
                }
            );

            return res.status(200).json({
                success: true,
                message: "Transport updated successfully",
                data: updatedTransport
            });
        }

        // Create new transport
        const transport = new Transport(req.body);
        const savedTransport = await transport.save();

        res.status(201).json({
            success: true,
            message: "Transport added successfully",
            data: savedTransport
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get all transports
router.get("/get", async (req, res) => {
    try {

        const transports = await Transport.find();

        res.status(200).json({
            success: true,
            data: transports
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update transport
router.put("/update/:id", async (req, res) => {
    try {

        const updatedTransport = await Transport.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTransport) {
            return res.status(404).json({
                success: false,
                message: "Transport not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Transport updated successfully",
            data: updatedTransport
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete transport
router.delete("/delete/:id", async (req, res) => {
    try {

        const deletedTransport = await Transport.findByIdAndDelete(
            req.params.id
        );

        if (!deletedTransport) {
            return res.status(404).json({
                success: false,
                message: "Transport not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Transport deleted successfully",
            data: deletedTransport
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;