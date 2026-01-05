const rateLimit = require('express-rate-limit');

// Global API Limiter: 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { error: 'Too many requests, please try again later.' },
});

// Auth Limiter: 5 failed attempts per hour window per IP
// (Ideally track by email, but IP is generic start)
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 requests per hour (Login/Register)
  message: { error: 'Too many login attempts, please try again after an hour.' },
});

// Upload Limiter (Anonymous / General Abuse prevention)
// Note: Logic for User Quotas (Plan-based) handled in Controller
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 uploads per hour safety cap
  message: { error: 'Upload limit reached, please slow down.' },
});

module.exports = { apiLimiter, authLimiter, uploadLimiter };
