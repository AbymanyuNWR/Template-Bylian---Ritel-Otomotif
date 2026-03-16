const mongoose = require('mongoose');

const LoyaltyTransactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['earn', 'redeem'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    bookingId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Booking'
    },
    balanceAfter: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('LoyaltyTransaction', LoyaltyTransactionSchema);
