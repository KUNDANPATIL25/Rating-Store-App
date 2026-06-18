const { Op, fn, col } = require('sequelize');
const { Store, Rating, sequelize } = require('../models');
const { validateRating } = require('../utils/validators');

// GET /api/stores -> normal user: list all stores with search by name/address
const getStoresForUser = async (req, res) => {
  try {
    const { name, address, sortBy, order } = req.query;
    const userId = req.user.id;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const allowedSortFields = ['name', 'address', 'overallRating'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      attributes: {
        include: [[fn('ROUND', fn('AVG', col('ratings.rating')), 1), 'overallRating']],
      },
      include: [{ model: Rating, as: 'ratings', attributes: [] }],
      group: ['Store.id'],
      subQuery: false,
      order:
        sortField === 'overallRating'
          ? [[sequelize.literal('overallRating'), sortOrder]]
          : [[sortField, sortOrder]],
    });

    // Attach the requesting user's own submitted rating for each store
    const storeIds = stores.map((s) => s.id);
    const userRatings = await Rating.findAll({
      where: { userId, storeId: { [Op.in]: storeIds } },
    });
    const userRatingMap = {};
    userRatings.forEach((r) => {
      userRatingMap[r.storeId] = r.rating;
    });

    const result = stores.map((store) => {
      const json = store.toJSON();
      json.userSubmittedRating = userRatingMap[store.id] || null;
      return json;
    });

    return res.status(200).json({ stores: result });
  } catch (err) {
    console.error('Get stores for user error:', err);
    return res.status(500).json({ message: 'Failed to fetch stores.' });
  }
};

// POST /api/stores/:storeId/ratings -> submit a new rating
const submitRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const ratingErr = validateRating(rating);
    if (ratingErr) {
      return res.status(400).json({ message: 'Validation failed.', errors: { rating: ratingErr } });
    }

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const existing = await Rating.findOne({ where: { userId, storeId } });
    if (existing) {
      return res.status(409).json({ message: 'You have already rated this store. Use update instead.' });
    }

    const newRating = await Rating.create({ userId, storeId, rating: Number(rating) });

    return res.status(201).json({ message: 'Rating submitted successfully.', rating: newRating });
  } catch (err) {
    console.error('Submit rating error:', err);
    return res.status(500).json({ message: 'Failed to submit rating.' });
  }
};

// PUT /api/stores/:storeId/ratings -> modify an existing rating
const updateRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const ratingErr = validateRating(rating);
    if (ratingErr) {
      return res.status(400).json({ message: 'Validation failed.', errors: { rating: ratingErr } });
    }

    const existing = await Rating.findOne({ where: { userId, storeId } });
    if (!existing) {
      return res.status(404).json({ message: 'You have not rated this store yet.' });
    }

    existing.rating = Number(rating);
    await existing.save();

    return res.status(200).json({ message: 'Rating updated successfully.', rating: existing });
  } catch (err) {
    console.error('Update rating error:', err);
    return res.status(500).json({ message: 'Failed to update rating.' });
  }
};

module.exports = { getStoresForUser, submitRating, updateRating };
