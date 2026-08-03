const { httpRequestDurationMicroseconds, httpRequestsTotal } = require('../utils/metrics');

const metricsMiddleware = (req, res, next) => {
  if (req.path === '/metrics' || req.path === '/health') {
    return next();
  }

  const end = httpRequestDurationMicroseconds.startTimer();
  
  res.on('finish', () => {
    const route = req.route ? req.route.path : req.path;
    const labels = {
      method: req.method,
      route: route,
      code: res.statusCode
    };
    
    end(labels);
    httpRequestsTotal.inc(labels);
  });

  next();
};

module.exports = metricsMiddleware;
