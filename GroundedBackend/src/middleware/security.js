import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { HttpError } from '../utils/HttpError.js';

// Blocks write requests that a browser sends from some other website.
// (Together with SameSite cookies this stops cross-site request forgery.)
export function originCheck(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin && !config.clientOrigins.includes(origin)) {
    return next(new HttpError(403, 'This request came from a website that is not allowed.'));
  }
  next();
}

const limiter = (windowMs, limit, message, extra = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { message } },
    ...extra,
  });

const MINUTES_15 = 15 * 60 * 1000;

export const apiLimiter = limiter(MINUTES_15, 600, 'Too many requests. Please slow down.');
export const loginLimiter = limiter(MINUTES_15, 10, 'Too many sign-in attempts. Try again in 15 minutes.', {
  skipSuccessfulRequests: true,
});
export const registerLimiter = limiter(60 * 60 * 1000, 20, 'Too many accounts created from this connection.');
export const orderLimiter = limiter(MINUTES_15, 30, 'Too many orders from this connection. Try again later.');
export const lookupLimiter = limiter(MINUTES_15, 30, 'Too many lookups. Try again in a few minutes.');