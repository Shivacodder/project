
const mongoose = require('mongoose');
const { mongoUri } = require('./appConfig');
const logger = require('./logger');

mongoose.set('strictQuery', true);

async function connectDB() {
  try {
    await mongoose.connect(mongoUri, {
      autoIndex: true,
    });
    logger.info('MongoDB connected');
  } catch (err) {
    logger.error('MongoDB connection error', err);
    process.exit(1);
  }
}

module.exports = connectDB;
