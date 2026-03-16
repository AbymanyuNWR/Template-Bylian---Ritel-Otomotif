const Maintenance = require('../models/Maintenance');
const Car = require('../models/Car');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all maintenance logs
// @route   GET /api/v1/fleet/maintenance
// @access  Private/Admin
exports.getMaintenanceLogs = asyncHandler(async (req, res, next) => {
    const logs = await Maintenance.find().populate('carId', 'name licensePlate');

    res.status(200).json({
        success: true,
        count: logs.length,
        data: logs
    });
});

// @desc    Add maintenance record
// @route   POST /api/v1/fleet/maintenance
// @access  Private/Admin
exports.addMaintenanceRecord = asyncHandler(async (req, res, next) => {
    const maintenance = await Maintenance.create(req.body);

    // Update car status if needed
    if (req.body.status === 'pending') {
        await Car.findByIdAndUpdate(req.body.carId, { 'status': 'Maintenance' });
    }

    res.status(201).json({
        success: true,
        data: maintenance
    });
});
