const bcrypt = require('bcryptjs');
const { Op, fn, col } = require('sequelize');
const { User, Store, Rating, sequelize } = require('../models');
const {
  validateName,
  validateAddress,
  validateEmail,
  validatePassword,
} = require('../utils/validators');

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    return res.status(200).json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ message: 'Failed to load dashboard stats.' });
  }
};

// POST /api/admin/users -> add normal user or admin user (or store owner)
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const allowedRoles = ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'];
    const finalRole = allowedRoles.includes(role) ? role : 'NORMAL_USER';

    const errors = {};
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const addressErr = validateAddress(address);
    const passwordErr = validatePassword(password);

    if (nameErr) errors.name = nameErr;
    if (emailErr) errors.email = emailErr;
    if (addressErr) errors.address = addressErr;
    if (passwordErr) errors.password = passwordErr;

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      address,
      password: hashedPassword,
      role: finalRole,
    });

    return res.status(201).json({
      message: 'User created successfully.',
      user: { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role },
    });
  } catch (err) {
    console.error('Create user error:', err);
    return res.status(500).json({ message: 'Failed to create user.' });
  }
};

// POST /api/admin/stores -> add new store
const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const errors = {};
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const addressErr = validateAddress(address);

    if (nameErr) errors.name = nameErr;
    if (emailErr) errors.email = emailErr;
    if (addressErr) errors.address = addressErr;

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    const existingStore = await Store.findOne({ where: { email } });
    if (existingStore) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner) {
        return res.status(400).json({ message: 'Specified store owner does not exist.' });
      }
      if (owner.role !== 'STORE_OWNER') {
        return res.status(400).json({ message: 'Specified user is not a Store Owner.' });
      }
    }

    const store = await Store.create({ name, email, address, ownerId: ownerId || null });

    return res.status(201).json({ message: 'Store created successfully.', store });
  } catch (err) {
    console.error('Create store error:', err);
    return res.status(500).json({ message: 'Failed to create store.' });
  }
};

// GET /api/admin/stores -> list stores with filters + sorting + average rating
const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy, order } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const allowedSortFields = ['name', 'email', 'address', 'rating'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      attributes: {
        include: [[fn('ROUND', fn('AVG', col('ratings.rating')), 1), 'averageRating']],
      },
      include: [{ model: Rating, as: 'ratings', attributes: [] }],
      group: ['Store.id'],
      subQuery: false,
      order:
        sortField === 'rating'
          ? [[sequelize.literal('averageRating'), sortOrder]]
          : [[sortField, sortOrder]],
    });

    return res.status(200).json({ stores });
  } catch (err) {
    console.error('Get stores error:', err);
    return res.status(500).json({ message: 'Failed to fetch stores.' });
  }
};

// GET /api/admin/users -> list normal + admin + store owner users with filters/sorting
const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, order } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;

    const allowedSortFields = ['name', 'email', 'address', 'role'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
      order: [[sortField, sortOrder]],
    });

    return res.status(200).json({ users });
  } catch (err) {
    console.error('Get users error:', err);
    return res.status(500).json({ message: 'Failed to fetch users.' });
  }
};

// GET /api/admin/users/:id -> view single user detail (with rating if Store Owner)
const getUserDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
      include: [{ model: Store, as: 'store' }],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let responseData = user.toJSON();

    if (user.role === 'STORE_OWNER' && user.store) {
      const avgResult = await Rating.findOne({
        where: { storeId: user.store.id },
        attributes: [[fn('ROUND', fn('AVG', col('rating')), 1), 'averageRating']],
        raw: true,
      });
      responseData.rating = avgResult && avgResult.averageRating ? Number(avgResult.averageRating) : null;
    }

    return res.status(200).json({ user: responseData });
  } catch (err) {
    console.error('Get user detail error:', err);
    return res.status(500).json({ message: 'Failed to fetch user details.' });
  }
};

module.exports = {
  getDashboard,
  createUser,
  createStore,
  getStores,
  getUsers,
  getUserDetail,
};
