import { rateLimit } from 'express-rate-limit';

const globalRateLimiterMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

const registerRateLimiterMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many registration attempts. Please try again later.',
  },
});

const loginRateLimiterMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
});

const paymentRateLimiterMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many payment requests. Please try again later.',
  },
});

export {
  globalRateLimiterMiddleware,
  registerRateLimiterMiddleware,
  loginRateLimiterMiddleware,
  paymentRateLimiterMiddleware,
};
