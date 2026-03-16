const Booking = require('../models/Booking');
const Car = require('../models/Car');
const User = require('../models/User');
const Referral = require('../models/Referral');
const LoyaltyTransaction = require('../models/LoyaltyTransaction');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all bookings
// @route   GET /api/v1/bookings
// @access  Private
exports.getBookings = asyncHandler(async (req, res, next) => {
    let query;

    if (req.user.role !== 'admin') {
        query = Booking.find({ userId: req.user.id }).populate('carId branchId');
    } else {
        query = Booking.find().populate('userId carId branchId');
    }

    const bookings = await query;

    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });
});

// @desc    Create new booking
// @route   POST /api/v1/bookings
// @access  Private
exports.createBooking = asyncHandler(async (req, res, next) => {
    req.body.userId = req.user.id;
    const { carId, referralCode } = req.body;

    // Check availability
    const car = await Car.findById(carId);
    if (!car) {
        return next(new ErrorResponse(`Car not found with id of ${carId}`, 404));
    }

    // Referral Logic
    if (referralCode) {
        const referrer = await User.findOne({ referralCode });
        if (referrer && referrer._id.toString() !== req.user.id) {
            // Apply 5% discount
            req.body.totalPrice = req.body.totalPrice * 0.95;
            req.body.referralApplied = true;
            
            // Create Referral Record
            await Referral.create({
                referrerId: referrer._id,
                referredId: req.user.id,
                code: referralCode,
                discountApplied: 5
            });
        }
    }

    const booking = await Booking.create(req.body);

    // Socket.io: Notify Admins
    if (req.io) {
        req.io.emit('new_booking', {
            message: `Pesan baru dari ${req.user.name}`,
            bookingId: booking._id
        });
    }

    res.status(201).json({
        success: true,
        data: booking
    });
});

// @desc    Update booking status
// @route   PUT /api/v1/bookings/:id
// @access  Private (Admin/User)
exports.updateBooking = asyncHandler(async (req, res, next) => {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
        return next(new ErrorResponse(`Booking not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is booking owner or admin
    if (booking.userId.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this booking`, 401));
    }

    const oldStatus = booking.status;
    
    booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    // Loyalty Points Logic: Award points when status changes to 'completed'
    if (booking.status === 'completed' && oldStatus !== 'completed') {
        const user = await User.findById(booking.userId);
        
        // Award 1 point for every Rp 10.000 spent
        const pointsEarned = Math.floor(booking.totalPrice / 10000);
        user.loyaltyPoints += pointsEarned;
        await user.save();

        await LoyaltyTransaction.create({
            userId: user._id,
            type: 'earn',
            amount: pointsEarned,
            bookingId: booking._id,
            balanceAfter: user.loyaltyPoints
        });
    }

    // Socket.io: Notify User
    if (req.io) {
        req.io.to(booking.userId.toString()).emit('booking_updated', {
            message: `Status pemesanan Anda: ${booking.status}`,
            bookingId: booking._id,
            status: booking.status
        });
    }

    res.status(200).json({
        success: true,
        data: booking
    });
});
