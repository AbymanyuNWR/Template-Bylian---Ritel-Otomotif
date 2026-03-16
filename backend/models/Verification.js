const mongoose = require('mongoose');

const VerificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['ktp', 'email', 'phone'],
        required: true
    },
    data: {
        fotoUrl: String,
        extractedText: String
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    verifiedAt: Date,
    adminNote: String
}, {
    timestamps: true
});

module.exports = mongoose.model('Verification', VerificationSchema);
