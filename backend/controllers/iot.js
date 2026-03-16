const IoTTelemetry = require('../models/IoTTelemetry');
const Car = require('../models/Car');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

// Helper to ensure dummy data exists
const findOrCreateTelemetry = async (carId) => {
    let telemetry = await IoTTelemetry.findOne({ carId });
    if (!telemetry) {
        // Defaults for simulation
        telemetry = await IoTTelemetry.create({
            carId,
            engineStatus: 'off',
            climateControl: { status: 'off', targetTemperature: 22 },
            lockStatus: 'locked',
            batteryLevel: Math.floor(Math.random() * (100 - 80 + 1)) + 80, // 80-100%
            fuelLevel: Math.floor(Math.random() * (100 - 80 + 1)) + 80,
            location: {
                type: 'Point',
                coordinates: [106.827153, -6.175110] // Monas default
            }
        });
    }
    return telemetry;
};

// @desc    Get vehicle telemetry data
// @route   GET /api/v1/iot/:carId
// @access  Private (User can only see if they have active booking, but for demo we allow authenticated users)
exports.getTelemetry = asyncHandler(async (req, res, next) => {
    const carId = req.params.carId;
    
    // Verify car exists
    const car = await Car.findById(carId);
    if (!car) {
        return next(new ErrorResponse(`Car not found with id of ${carId}`, 404));
    }

    const telemetry = await findOrCreateTelemetry(carId);

    res.status(200).json({
        success: true,
        data: telemetry
    });
});

// @desc    Update engine status
// @route   PUT /api/v1/iot/:carId/engine
// @access  Private
exports.toggleEngine = asyncHandler(async (req, res, next) => {
    const { action } = req.body; // 'on' or 'off'
    
    if (!['on', 'off'].includes(action)) {
        return next(new ErrorResponse('Invalid engine action', 400));
    }

    const telemetry = await findOrCreateTelemetry(req.params.carId);
    telemetry.engineStatus = action;
    telemetry.lastPing = Date.now();
    await telemetry.save();

    // Socket.io for real-time dashboard update
    if (req.io) {
        req.io.emit(`iot_update_${req.params.carId}`, { type: 'engine', status: action });
    }

    res.status(200).json({
        success: true,
        data: telemetry
    });
});

// @desc    Update climate control
// @route   PUT /api/v1/iot/:carId/climate
// @access  Private
exports.toggleClimate = asyncHandler(async (req, res, next) => {
    const { action, targetTemperature } = req.body;
    
    const telemetry = await findOrCreateTelemetry(req.params.carId);
    
    if (action) {
        if (!['on', 'off'].includes(action)) return next(new ErrorResponse('Invalid climate action', 400));
        telemetry.climateControl.status = action;
    }
    
    if (targetTemperature && targetTemperature >= 16 && targetTemperature <= 30) {
        telemetry.climateControl.targetTemperature = targetTemperature;
    }

    telemetry.lastPing = Date.now();
    await telemetry.save();

    if (req.io) {
        req.io.emit(`iot_update_${req.params.carId}`, { type: 'climate', data: telemetry.climateControl });
    }

    res.status(200).json({
        success: true,
        data: telemetry
    });
});

// @desc    Update lock status
// @route   PUT /api/v1/iot/:carId/lock
// @access  Private
exports.toggleLock = asyncHandler(async (req, res, next) => {
    const { action } = req.body; // 'locked' or 'unlocked'
    
    if (!['locked', 'unlocked'].includes(action)) {
        return next(new ErrorResponse('Invalid lock action', 400));
    }

    const telemetry = await findOrCreateTelemetry(req.params.carId);
    telemetry.lockStatus = action;
    telemetry.lastPing = Date.now();
    await telemetry.save();

    if (req.io) {
        req.io.emit(`iot_update_${req.params.carId}`, { type: 'lock', status: action });
    }

    res.status(200).json({
        success: true,
        data: telemetry
    });
});
