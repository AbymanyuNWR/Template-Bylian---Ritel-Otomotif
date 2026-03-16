const express = require('express');
const { getLoyaltyHistory, redeemPoints } = require('../controllers/loyalty');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/history', getLoyaltyHistory);
router.post('/redeem', redeemPoints);

module.exports = router;
