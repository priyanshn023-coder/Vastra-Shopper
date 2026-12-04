const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const ensureAdminUser = async () => {
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@shopper.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name: 'Shopper Admin',
      email,
      password,
      role: 'admin',
      cartData: {},
    });
    console.log(`Created admin account: ${email}`);
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
    console.log(`Promoted existing account to admin: ${email}`);
  }
  return admin;
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await ensureAdminUser();
      await mongoose.connection.close();
      process.exit(0);
    } catch (error) {
      console.error('Failed to ensure admin account:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = { ensureAdminUser };
