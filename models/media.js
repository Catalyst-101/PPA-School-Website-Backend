const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema({
    video_1: { type: String },
    about_1: { type: String },
    about_2: { type: String },
    about_3: { type: String },
    hero_1: { type: String },
    hero_2: { type: String },
    hero_3: { type: String },
    hero_4: { type: String },
    hero_5: { type: String },
    hero_6: { type: String },
    hero_7: { type: String },
    campus: { type: String },
    program_1: { type: String },
    program_2: { type: String },
    program_3: { type: String },
    program_4: { type: String },
});

module.exports = mongoose.model("Media", mediaSchema);