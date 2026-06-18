const express = require('express');
const router = express.Router();
const {
  getDashboard,
  createUser,
  createStore,
  getStores,
  getUsers,
  getUserDetail,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require authentication + ADMIN role
router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', getDashboard);

router.post('/users', createUser);
router.get('/users', getUsers);
router.get('/users/:id', getUserDetail);

router.post('/stores', createStore);
router.get('/stores', getStores);

module.exports = router;
