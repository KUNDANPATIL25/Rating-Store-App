const { fn, col } = require('sequelize');
const { Store, Rating, User } = require('../models');

// GET /api/store-owner/dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const store = await Store.findOne({ where: { ownerId } });
    if (!store) {
      return res.status(404).json({ message: 'No store is associated with this account.' });
    }

    const ratings = await Rating.findAll({
      where: { storeId: store.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'address'] }],
      order: [['createdAt', 'DESC']],
    });

    const avgResult = await Rating.findOne({
      where: { storeId: store.id },
      attributes: [[fn('ROUND', fn('AVG', col('rating')), 1), 'averageRating']],
      raw: true,
    });

    const averageRating = avgResult && avgResult.averageRating ? Number(avgResult.averageRating) : null;

    return res.status(200).json({
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      averageRating,
      raters: ratings.map((r) => ({
        ratingId: r.id,
        rating: r.rating,
        submittedAt: r.createdAt,
        user: r.user,
      })),
    });
  } catch (err) {
    console.error('Owner dashboard error:', err);
    return res.status(500).json({ message: 'Failed to load store owner dashboard.' });
  }
};

module.exports = { getOwnerDashboard };
