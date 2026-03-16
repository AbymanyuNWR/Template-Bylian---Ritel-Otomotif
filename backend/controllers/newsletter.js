const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');
const logger = require('../utils/logger');

// @desc    Subscribe to newsletter
// @route   POST /api/v1/newsletter/subscribe
// @access  Public
exports.subscribe = asyncHandler(async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new ErrorResponse('Silakan masukkan email', 400));
    }

    // In a real app, integrate with Mailchimp here
    // Simulation:
    logger.info(`Newsletter Subscription: ${email}`);
    
    // Simulate complex logic
    const isMockSuccess = true; 

    if (!isMockSuccess) {
        return next(new ErrorResponse('Gagal mendaftar newsletter, silakan coba lagi nanti', 500));
    }

    res.status(200).json({
        success: true,
        message: 'Terima kasih telah berlangganan newsletter kami! Cek email Anda untuk konfirmasi.'
    });
});
