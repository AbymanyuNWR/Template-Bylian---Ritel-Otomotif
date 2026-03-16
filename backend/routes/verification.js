const express = require('express');
const { 
    verifyKTP, 
    getVerificationStatus, 
    getVerifications, 
    updateVerificationStatus 
} = require('../controllers/verification');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const fileUpload = require('express-fileupload');

router.use(protect);

router.post('/ktp', fileUpload(), verifyKTP);
router.get('/status', getVerificationStatus);

// Admin only routes
router.use(authorize('admin'));
router.get('/', getVerifications);
router.put('/:id', updateVerificationStatus);

module.exports = router;
