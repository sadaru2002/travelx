import { rateLimit } from 'express-rate-limit';

export const rateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 120, // max 120 requests per IP per minute
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP, please try again after a minute',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

