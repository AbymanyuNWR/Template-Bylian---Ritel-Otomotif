const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a car name'],
        trim: true,
        unique: true
    },
    type: {
        type: String,
        enum: ['MPV', 'SUV', 'Sedan', 'Hatchback', 'Luxury', 'Van'],
        required: true
    },
    transmission: {
        type: String,
        enum: ['Manual', 'Automatic'],
        required: true
    },
    pricePerDay: {
        type: Number,
        required: true
    },
    availableCities: [{
        type: String,
        required: true
    }],
    images: [{
        type: String,
        required: true
    }],
    withDriverOption: {
        type: Boolean,
        default: true
    },
    specs: {
        seats: Number,
        fuelType: {
            type: String,
            enum: ['Gasoline', 'Diesel', 'Electric', 'Hybrid']
        },
        ac: {
            type: Boolean,
            default: true
        },
        other: {
            gps: Boolean,
            insurance: Boolean
        }
    },
    availability: [{
        date: Date,
        status: {
            type: String,
            enum: ['available', 'booked', 'maintenance'],
            default: 'available'
        },
        branchId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Branch'
        }
    }],
    maintenanceHistory: [{
        date: Date,
        description: String,
        cost: Number
    }],
    reviews: [{
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        },
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        comment: String,
        date: {
            type: Date,
            default: Date.now
        },
        approved: {
            type: Boolean,
            default: false
        }
    }],
    averageRating: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Indexing for search
CarSchema.index({ name: 'text', type: 'text' });

module.exports = mongoose.model('Car', CarSchema);
