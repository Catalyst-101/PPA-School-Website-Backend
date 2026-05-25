const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema({

    overview: {
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        image: {
            type: String,
            required: true
        },
    },

    mission: {
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        }
    },

    vision: {
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        }
    },

    o1: {
        name: {
            type: String,
            required: true
        },
        position: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        image: {
            type: Buffer,
            required: true
        },
    },

    o2: {
        name: {
            type: String,
            required: true
        },
        position: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        image: {
            type: Buffer,
            required: true
        },
    }
});

module.exports = mongoose.model('About', aboutSchema);