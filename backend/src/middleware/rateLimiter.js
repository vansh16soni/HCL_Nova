const rateLimit = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 60 * 1000, // NFR-009: 100 requests/minute
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later.' } },
});
