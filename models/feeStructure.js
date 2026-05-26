const mongoose = require("mongoose");

const feeStructureSchema = new mongoose.Schema({

    class: {
        type: String,
        required: true
    },

    m_fee: {
        type: Number,
        required: true
    },

    a_fee: {
        type: Number,
        default: 0
    },

    r_fee: {
        type: Number,
        required: true
    },

    ms_fee: {
        type: Number,
        required: true
    },

    a_charges: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model("FeeStructure", feeStructureSchema);