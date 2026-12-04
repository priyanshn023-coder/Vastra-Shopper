const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const app = require('./app');
const connectDB = require('./config/db');
const { ensureAdminUser } = require('./seed/ensureAdmin');

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();
    if (process.env.AUTO_SEED_ADMIN !== 'false') {
      await ensureAdminUser();
    }
    app.listen(PORT, () => {
      console.log(`Shopper Server Running on Port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
