require('dotenv').config();
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const { User } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const existingAdmin = await User.findOne({ where: { email: 'admin@storerating.com' } });

    if (existingAdmin) {
      console.log('Admin already exists. Skipping seed.');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 10);

    await User.create({
      name: 'System Administrator Account', // must be >= 20 chars per validation rules
      email: 'admin@storerating.com',
      password: hashedPassword,
      address: 'Head Office',
      role: 'ADMIN',
    });

    console.log('Admin user created:');
    console.log('Email: admin@storerating.com');
    console.log('Password: Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
