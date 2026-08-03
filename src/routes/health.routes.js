const express = require('express');
const { getHealthStatus, getLiveness } = require('../controllers/health.controller');

const router = express.Router();

router.get('/health', getHealthStatus);
router.get('/health/liveness', getLiveness);

module.exports = router;
