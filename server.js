const dotenv = require('dotenv');
dotenv.config();

const app = require('./src/app');
const { connectDB, disconnectDB } = require('./src/config/db');
const logger = require('./src/utils/logger');

// Catch Uncaught Exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...', err);
  process.exit(1);
});

const PORT = process.env.PORT || 3000;

// Connect to Database & Start Server
connectDB().then(() => {
  const server = app.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Handle Unhandled Rejections
  process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION! 💥 Shutting down...', err);
    server.close(() => {
      process.exit(1);
    });
  });

  // Handle Graceful Shutdown
  const gracefulShutdown = (signal) => {
    logger.info(`${signal} RECEIVED. Shutting down gracefully...`);
    server.close(async () => {
      logger.info('HTTP server closed.');
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
});
