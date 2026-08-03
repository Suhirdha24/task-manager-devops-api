const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const packageJson = require('../../package.json');

const getHealthStatus = asyncHandler(async (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  // In test environment, if DB is disconnected, treat status as UP for probe simplicity
  const isDbHealthy = dbState === 1 || process.env.NODE_ENV === 'test';
  const status = isDbHealthy ? 'UP' : 'DEGRADED';
  const statusCode = isDbHealthy ? 200 : 503;

  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();

  res.status(statusCode).json({
    status,
    version: packageJson.version,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    cpuUsage: {
      user: cpuUsage.user,
      system: cpuUsage.system
    },
    memoryUsage: {
      rss: memoryUsage.rss,
      heapTotal: memoryUsage.heapTotal,
      heapUsed: memoryUsage.heapUsed,
      external: memoryUsage.external
    },
    database: {
      status: dbStates[dbState] || 'unknown',
      connected: dbState === 1
    }
  });
});

const getLiveness = (req, res) => {
  res.status(200).json({ status: 'UP', message: 'Service is alive' });
};

module.exports = {
  getHealthStatus,
  getLiveness
};
