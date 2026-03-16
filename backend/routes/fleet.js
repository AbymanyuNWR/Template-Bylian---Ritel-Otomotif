const express = require('express');
const { getMaintenanceLogs, addMaintenanceRecord } = require('../controllers/fleet');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/maintenance', getMaintenanceLogs);
router.post('/maintenance', addMaintenanceRecord);

module.exports = router;
