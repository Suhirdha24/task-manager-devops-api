const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  const connString = process.env.MONGODB_URI;
  if (!connString) {
    logger.error('MONGODB_URI environment variable is not defined.');
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    return;
  }

  try {
    const conn = await mongoose.connect(connString);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`MongoDB Connection Error: ${error.message}`);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB Connection Closed.');
  } catch (error) {
    logger.error(`Error closing MongoDB Connection: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
