const Tesseract = require('tesseract.js');
const Verification = require('../models/Verification');
const User = require('../models/User');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Upload & Verify KTP
// @route   POST /api/v1/verification/ktp
// @access  Private
exports.verifyKTP = asyncHandler(async (req, res, next) => {
    if (!req.files || !req.files.ktp) {
        return next(new ErrorResponse('Silakan upload foto KTP', 400));
    }

    const ktpFile = req.files.ktp;

    // Use Tesseract to perform OCR
    // Note: In a production environment, this should be done in a background worker
    const { data: { text } } = await Tesseract.recognize(
        ktpFile.data,
        'ind', // Indonesian language
        { logger: m => console.log(m) }
    );

    // Basic regex to find 16-digit NIK
    const nikMatch = text.match(/\b\d{16}\b/);
    const nik = nikMatch ? nikMatch[0] : null;

    if (!nik) {
        return next(new ErrorResponse('NIK tidak terdeteksi dengan jelas. Pastikan foto terang dan terbaca.', 400));
    }

    // Save verification data
    const verification = await Verification.create({
        userId: req.user.id,
        type: 'ktp',
        status: 'pending',
        data: {
            nik,
            rawText: text
        }
    });

    // Socket.io: Notify Admins
    if (req.io) {
        req.io.emit('new_verification', {
            message: `Verifikasi KTP baru dari ${req.user.name}`,
            verificationId: verification._id
        });
    }

    res.status(200).json({
        success: true,
        data: {
            nik,
            message: 'KTP berhasil diupload dan sedang diverifikasi.'
        }
    });
});

// @desc    Get all verifications (Admin)
// @route   GET /api/v1/verification
// @access  Private/Admin
exports.getVerifications = asyncHandler(async (req, res, next) => {
    const verifications = await Verification.find().populate('userId', 'name email');

    res.status(200).json({
        success: true,
        count: verifications.length,
        data: verifications
    });
});

// @desc    Update verification status (Admin)
// @route   PUT /api/v1/verification/:id
// @access  Private/Admin
exports.updateVerificationStatus = asyncHandler(async (req, res, next) => {
    let verification = await Verification.findById(req.params.id);

    if (!verification) {
        return next(new ErrorResponse('Verifikasi tidak ditemukan', 404));
    }

    verification = await Verification.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    // If approved, update user model
    if (req.body.status === 'approved') {
        await User.findByIdAndUpdate(verification.userId, { isVerified: true });
    }

    // Socket.io: Notify User
    if (req.io) {
        req.io.to(verification.userId.toString()).emit('verification_updated', {
            message: `Verifikasi KTP Anda: ${verification.status}`,
            status: verification.status
        });
    }

    res.status(200).json({
        success: true,
        data: verification
    });
});

// @desc    Get user verification status
// @route   GET /api/v1/verification/status
// @access  Private
exports.getVerificationStatus = asyncHandler(async (req, res, next) => {
    const verification = await Verification.findOne({ userId: req.user.id }).sort('-createdAt');

    res.status(200).json({
        success: true,
        data: verification || { status: 'none' }
    });
});
