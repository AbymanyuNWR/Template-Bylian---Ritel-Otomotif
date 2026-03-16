const express = require('express');
const getWeather = require('../utils/weather');
const asyncHandler = require('../middleware/async');
const router = express.Router();

router.get('/:city', asyncHandler(async (req, res, next) => {
    const weatherData = await getWeather(req.params.city);
    
    res.status(200).json({
        success: true,
        data: weatherData
    });
}));

module.exports = router;
