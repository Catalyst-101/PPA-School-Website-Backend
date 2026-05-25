const mongoose = require("mongoose");

const applySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    stock: {
        type: Number,
        default: 0
    },

    isAvailable: {
        type: Boolean,
        default: true
    }
});

// Model creation
const Product = mongoose.model("Product", productSchema);

module.exports = Product;