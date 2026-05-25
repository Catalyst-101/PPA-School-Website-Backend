const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
    },

    phone: {
        type: Number,
        required: true
    },

    message: {
        type: String,
        required: true
    },

    status: {
        type: String,
        default: "new",
    },

    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Contact", contactSchema);