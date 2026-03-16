const mongoose = require('mongoose');

const IoTTelemetrySchema = new mongoose.Schema({
    carId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Car',
        required: true,
        unique: true
    },
    engineStatus: {
        type: String,
        enum: ['on', 'off'],
        default: 'off'
    },
    climateControl: {
        status: {
            type: String,
            enum: ['on', 'off'],
            default: 'off'
        },
        targetTemperature: {
            type: Number,
            default: 22, // Celsius
            min: 16,
            max: 30
        }
    },
    lockStatus: {
        type: String,
        enum: ['locked', 'unlocked'],
        default: 'locked'
    },
    batteryLevel: {
        type: Number,
        default: 100, // Percentage
        min: 0,
        max: 100
    },
    fuelLevel: {
        type: Number,
        default: 100, // Percentage
        min: 0,
        max: 100
    },
    location: {
        type: {
            type: String, // Don't do `{ location: { type: String } }`
            enum: ['Point'], // 'location.type' must be 'Point'
        },
        coordinates: {
            type: [Number],
            index: '2dsphere'
        }
    },
    lastPing: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('IoTTelemetry', IoTTelemetrySchema);
