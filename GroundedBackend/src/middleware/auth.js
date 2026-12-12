import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

const COOKIE = 'token';

const cookieOptions = {
  httpOnly: true, // JavaScript on the page can never read it
  sameSite: 'lax', // not sent on requests started by other websites
  secure: config.isProd, // https only in production
  path: '/',
};

export function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, config.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: `${config.JWT_EXPIRES_DAYS}d`,
  });
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: config.JWT_EXPIRES_DAYS * 24 * 60 * 60 * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE, cookieOptions);
}

// Runs on every /api request. Sets req.user (or null). The account is read
// from the database each time, so a deleted user or changed role takes effect at once.
export async function loadUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[COOKIE];
  if (!token) return next();

  try {
    const payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] });
    if (/^[a-f0-9]{24}$/i.test(String(payload.sub))) {
      req.user = await User.findById(payload.sub);
    }
  } catch {
    // expired or tampered token: treat the visitor as signed out
  }
  next();
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in first.'));
  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Please sign in first.'));
  if (req.user.role !== 'admin') return next(new HttpError(403, 'You do not have access to this.'));
  next();
}