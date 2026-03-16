const mongoose = require('mongoose');

const ReferralSchema = new mongoose.Schema({
    referrerId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    referredId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    code: {
        type: String,
        required: true
    },
    discountApplied: {
        type: Number,
        default: 0
    },
    pointsAwarded: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Referral', ReferralSchema);
