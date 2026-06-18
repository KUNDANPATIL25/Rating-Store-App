const express = require('express');
const router = express.Router();
const { getStoresForUser, submitRating, updateRating } = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');

// Normal users (and admin can browse too, but spec scopes this to normal user feature)
router.use(authenticate, authorize('NORMAL_USER'));

router.get('/', getStoresForUser);
router.post('/:storeId/ratings', submitRating);
router.put('/:storeId/ratings', updateRating);

module.exports = router;
