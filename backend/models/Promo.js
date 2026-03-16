const mongoose = require('mongoose');

const PromoSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Please add a promo code'],
        unique: true,
        uppercase: true,
        trim: true
    },
    discountPercent: {
        type: Number,
        min: 1,
        max: 100
    },
    discountAmount: {
        type: Number,
        default: 0
    },
    expiryDate: {
        type: Date,
        required: true
    },
    usageLimit: {
        type: Number,
        default: 50
    },
    usedBy: [{
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        },
        usedAt: Date
    }],
    minBookingAmount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Promo', PromoSchema);
