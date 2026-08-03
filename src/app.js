const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const logger = require('./utils/logger');
const AppError = require('./utils/appError');
const globalErrorHandler = require('./middlewares/error.middleware');
const metricsMiddleware = require('./middlewares/metrics.middleware');
const swaggerSpec = require('./config/swagger');

const healthRoutes = require('./routes/health.routes');
const metricsRoutes = require('./routes/metrics.routes');
const taskRoutes = require('./routes/task.routes');

const app = express();

// Security HTTP headers (configuring CSP for Swagger UI)
app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

// Cross-Origin Resource Sharing
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));

// Gzip Compression
app.use(compression());

// Request Body Parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// HTTP Request Logger using Morgan & Winston
const morganStream = {
  write: (message) => logger.info(message.trim())
};
app.use(morgan(':method :url :status :res[content-length] - :response-time ms', { stream: morganStream }));

// Prometheus Metrics Middleware
app.use(metricsMiddleware);

// Interactive Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// System & Observability Routes
app.use('/', healthRoutes);
app.use('/', metricsRoutes);

// API Routes
app.use('/api/v1/tasks', taskRoutes);

// 404 Handler for Unhandled Routes
app.use((req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handling Middleware
app.use(globalErrorHandler);

module.exports = app;
