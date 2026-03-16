const express = require('express');
const { getBranches, getBranch, createBranch } = require('../controllers/branches');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router
    .route('/')
    .get(getBranches)
    .post(protect, authorize('admin'), createBranch);

router.route('/:id').get(getBranch);

module.exports = router;
