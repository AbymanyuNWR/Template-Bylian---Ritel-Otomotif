const express = require('express');
const { getCars, getCar, createCar } = require('../controllers/cars');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router
    .route('/')
    .get(getCars)
    .post(protect, authorize('admin'), createCar);

router.route('/:id').get(getCar);

module.exports = router;
