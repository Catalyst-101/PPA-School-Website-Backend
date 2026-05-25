const express = require("express");
const FAQ = require("../models/faq");

const router = express.Router();

// Get FAQ Data
router.get("/get", async (req, res) => {
    try {
        const faqData = await FAQ.find();
        res.status(200).json({
            success: true,
            message: "FAQ data fetched successfully",
            data: faqData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Add FAQ
router.post("/add", async (req, res) => {
    try {
        const { question, answer } = req.body;
        const faq = new FAQ({ question, answer });
        await faq.save();
        res.status(201).json({
            success: true,
            message: "FAQ added successfully",
            data: faq
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update FAQ
router.put("/update/:id", async (req, res) => {
    try {
        const { question, answer } = req.body;
        const faq = await FAQ.findByIdAndUpdate(
            req.params.id,
            { question, answer },
            { new: true }
        );

        if (!faq) {
            return res.status(404).json({
                success: false,
                message: "FAQ not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "FAQ updated successfully",
            data: faq
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete FAQ
router.delete("/delete/:id", async (req, res) => {
    try {
        const faq = await FAQ.findByIdAndDelete(req.params.id);

        if (!faq) {
            return res.status(404).json({
                success: false,
                message: "FAQ not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "FAQ deleted successfully",
            data: faq
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;