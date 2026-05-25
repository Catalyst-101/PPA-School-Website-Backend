const express = require("express");
const Contact = require("../models/contact");

const router = express.Router();

router.post("/add", async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;
        const newContact = new Contact({ name, email, phone, message });
        const savedContact = await newContact.save();
        res.status(201).json({
            success: true,
            message: "Contact message submitted successfully",
            data: savedContact
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

router.get("/get", async (req, res) => {
    try {
        const contacts = await Contact.find();
        res.status(200).json({
            success: true,
            message: "Contacts fetched successfully",
            data: contacts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Mark contact as seen
router.put("/seen/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const updatedContact = await Contact.findByIdAndUpdate(
            id,
            { status: "seen" },
            { new: true }
        );

        if (!updatedContact) {
            return res.status(404).json({
                success: false,
                message: "Contact not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Contact marked as seen",
            data: updatedContact
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

router.delete("/delete/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const deletedContact = await Contact.findByIdAndDelete(id);

        if (!deletedContact) {
            return res.status(404).json({
                success: false,
                message: "Contact not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Contact deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;