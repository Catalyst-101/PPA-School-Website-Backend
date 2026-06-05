const mongoose = require("mongoose");

const transportSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    fee: {
        type: Number,
        required: true
    },

    coverage: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },
});

module.exports = mongoose.model("Transport", transportSchema);
