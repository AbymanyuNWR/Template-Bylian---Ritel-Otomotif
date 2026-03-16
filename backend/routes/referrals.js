const express = require('express');
const { validateReferralCode, getMyReferrals } = require('../controllers/referrals');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/validate/:code', validateReferralCode);
router.get('/my', getMyReferrals);

module.exports = router;
