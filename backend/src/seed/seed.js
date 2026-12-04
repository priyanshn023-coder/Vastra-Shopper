const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');
const PromoCode = require('../models/PromoCode');
const { buildProducts } = require('./productsData');

const seedDatabase = async () => {
  try {
    await connectDB();

    const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 4000}`;
    const products = buildProducts(serverUrl);

    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);

    const promoCodes = [
      { code: 'SHOPPER10', discountType: 'percentage', discountValue: 10, minOrderAmount: 50 },
      { code: 'WELCOME20', discountType: 'fixed', discountValue: 20, minOrderAmount: 100 },
    ];

    for (const promo of promoCodes) {
      await PromoCode.findOneAndUpdate(
        { code: promo.code },
        promo,
        { upsert: true, new: true }
      );
    }
    console.log(`Seeded ${promoCodes.length} promo codes`);

    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@shopper.local';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Shopper Admin',
        email: adminEmail,
        password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
        role: 'admin',
        cartData: {},
      });
      console.log(`Seeded admin account: ${adminEmail}`);
    }

    await mongoose.connection.close();
    console.log('Database seeding completed');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
