const Branch = require('../models/Branch');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all branches
// @route   GET /api/v1/branches
// @access  Public
exports.getBranches = asyncHandler(async (req, res, next) => {
    const branches = await Branch.find();

    res.status(200).json({
        success: true,
        count: branches.length,
        data: branches
    });
});

// @desc    Get single branch
// @route   GET /api/v1/branches/:id
// @access  Public
exports.getBranch = asyncHandler(async (req, res, next) => {
    const branch = await Branch.findById(req.params.id);

    if (!branch) {
        return next(
            new ErrorResponse(`Branch not found with id of ${req.params.id}`, 404)
        );
    }

    res.status(200).json({
        success: true,
        data: branch
    });
});

// @desc    Create new branch
// @route   POST /api/v1/branches
// @access  Private (Admin)
exports.createBranch = asyncHandler(async (req, res, next) => {
    const branch = await Branch.create(req.body);

    res.status(201).json({
        success: true,
        data: branch
    });
});
