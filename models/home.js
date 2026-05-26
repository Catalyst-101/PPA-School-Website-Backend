const mongoose = require("mongoose");


const homeSchema = new mongoose.Schema({
    hero: {

    }
});

module.exports = mongoose.model("Home", homeSchema);
