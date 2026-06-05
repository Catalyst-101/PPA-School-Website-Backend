const mongoose = require("mongoose");

const miscellaneousSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },

    phone: {
        code: {
            type: String,
            required: true
        },

        number: {
            type: Number,
            required: true
        }
    },

    whatsapp: {
        code: {
            type: String,
            required: true
        },

        number: {
            type: Number,
            required: true
        }
    },

    instagram: {
        type: String,
        required: true
    },

    facebook: {
        type: String,
        required: true
    },

    twitter: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    youtube: {
        type: String
    },

    googleMaps: {
        type: String
    },

    officeTimings: {
        type: String
    }

});

module.exports = mongoose.model("Miscellaneous", miscellaneousSchema);
