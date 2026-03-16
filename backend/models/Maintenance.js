const mongoose = require('mongoose');

const MaintenanceSchema = new mongoose.Schema({
    carId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Car',
        required: true
    },
    type: {
        type: String,
        enum: ['Routine', 'Repair', 'Tires', 'Oil Change', 'AC Service'],
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    cost: {
        type: Number,
        required: true
    },
    description: String,
    performedBy: String,
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'completed'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Maintenance', MaintenanceSchema);
