const User = require('../models/User');
const LoyaltyTransaction = require('../models/LoyaltyTransaction');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get loyalty points history
// @route   GET /api/v1/loyalty/history
// @access  Private
exports.getLoyaltyHistory = asyncHandler(async (req, res, next) => {
    const history = await LoyaltyTransaction.find({ userId: req.user.id }).sort('-createdAt');

    res.status(200).json({
        success: true,
        count: history.length,
        data: history
    });
});

// @desc    Redeem points for discount
// @route   POST /api/v1/loyalty/redeem
// @access  Private
exports.redeemPoints = asyncHandler(async (req, res, next) => {
    const { amount } = req.body; // amount in points

    if (!amount || amount <= 0) {
        return next(new ErrorResponse('Jumlah poin tidak valid', 400));
    }

    const user = await User.findById(req.user.id);

    if (user.loyaltyPoints < amount) {
        return next(new ErrorResponse('Poin tidak mencukupi', 400));
    }

    // Conversion: 100 points = Rp 50.000 (example)
    const discountValue = (amount / 100) * 50000;

    user.loyaltyPoints -= amount;
    await user.save();

    await LoyaltyTransaction.create({
        userId: user._id,
        type: 'redeem',
        amount,
        balanceAfter: user.loyaltyPoints
    });

    res.status(200).json({
        success: true,
        data: {
            discountValue,
            remainingPoints: user.loyaltyPoints
        }
    });
});
