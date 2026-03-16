const express = require('express');
const {
    getTelemetry,
    toggleEngine,
    toggleClimate,
    toggleLock
} = require('../controllers/iot');

const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/:carId', getTelemetry);
router.put('/:carId/engine', toggleEngine);
router.put('/:carId/climate', toggleClimate);
router.put('/:carId/lock', toggleLock);

module.exports = router;
