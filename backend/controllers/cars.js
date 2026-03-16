const Car = require('../models/Car');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all cars
// @route   GET /api/v1/cars
// @access  Public
exports.getCars = asyncHandler(async (req, res, next) => {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Car.find(JSON.parse(queryStr)).populate('availability.branchId');

    // Select Fields
    if (req.query.select) {
        const fields = req.query.select.split(',').join(' ');
        query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Car.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const cars = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
        pagination.next = {
            page: page + 1,
            limit
        };
    }

    if (startIndex > 0) {
        pagination.prev = {
            page: page - 1,
            limit
        };
    }

    res.status(200).json({
        success: true,
        count: cars.length,
        pagination,
        data: cars
    });
});

// @desc    Get single car
// @route   GET /api/v1/cars/:id
// @access  Public
exports.getCar = asyncHandler(async (req, res, next) => {
    const car = await Car.findById(req.params.id).populate('availability.branchId');

    if (!car) {
        return next(
            new ErrorResponse(`Car not found with id of ${req.params.id}`, 404)
        );
    }

    res.status(200).json({
        success: true,
        data: car
    });
});

// @desc    Create new car
// @route   POST /api/v1/cars
// @access  Private (Admin)
exports.createCar = asyncHandler(async (req, res, next) => {
    const car = await Car.create(req.body);

    res.status(201).json({
        success: true,
        data: car
    });
});
