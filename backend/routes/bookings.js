const express = require('express');
const { getBookings, createBooking, updateBooking } = require('../controllers/bookings');
const router = express.Router();
const { protect } = require('../middleware/auth');

router
    .route('/')
    .get(protect, getBookings)
    .post(protect, createBooking);

router.route('/:id').put(protect, updateBooking);

module.exports = router;
