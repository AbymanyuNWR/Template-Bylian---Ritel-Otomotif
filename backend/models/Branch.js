const mongoose = require('mongoose');

const BranchSchema = new mongoose.Schema({
    city: {
        type: String,
        required: [true, 'Please add a city'],
        unique: true
    },
    address: {
        type: String,
        required: [true, 'Please add an address']
    },
    coordinates: {
        lat: {
            type: Number,
            required: true
        },
        lng: {
            type: Number,
            required: true
        }
    },
    phone: {
        type: String,
        required: true
    },
    hours: {
        type: String,
        default: '08:00-20:00'
    },
    images: [String],
    weatherCache: {
        lastFetch: Date,
        data: Object
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Branch', BranchSchema);
