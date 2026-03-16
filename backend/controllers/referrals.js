const User = require('../models/User');
const Referral = require('../models/Referral');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Validate referral code
// @route   GET /api/v1/referrals/validate/:code
// @access  Private
exports.validateReferralCode = asyncHandler(async (req, res, next) => {
    const referrer = await User.findOne({ referralCode: req.params.code });

    if (!referrer) {
        return next(new ErrorResponse('Kode referral tidak valid', 404));
    }

    if (referrer._id.toString() === req.user.id) {
        return next(new ErrorResponse('Anda tidak bisa menggunakan kode referral sendiri', 400));
    }

    res.status(200).json({
        success: true,
        data: {
            referrerName: referrer.name,
            discount: 5 // 5% discount for the friend
        }
    });
});

// @desc    Get my referrals
// @route   GET /api/v1/referrals/my
// @access  Private
exports.getMyReferrals = asyncHandler(async (req, res, next) => {
    const referrals = await Referral.find({ referrerId: req.user.id }).populate('referredId', 'name email');

    res.status(200).json({
        success: true,
        count: referrals.length,
        data: referrals
    });
});
