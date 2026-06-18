const express = require('express');
const router = express.Router();
const { getOwnerDashboard } = require('../controllers/storeOwnerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('STORE_OWNER'));

router.get('/dashboard', getOwnerDashboard);

module.exports = router;
