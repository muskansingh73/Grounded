import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { validate } from '../middleware/validate.js';
import { loginLimiter, registerLimiter } from '../middleware/security.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';
import { anyPassword, email, newPassword } from '../validation/common.js';

const router = Router();
const BCRYPT_COST = 12;

// Used when the email is unknown, so "no such account" takes as long as
// "wrong password" and nobody can tell which emails have accounts.
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync('not-a-real-password', BCRYPT_COST));

const registerBody = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email,
  password: newPassword,
});

const loginBody = z.object({ email, password: anyPassword });

router.post('/register', registerLimiter, validate({ body: registerBody }), async (req, res) => {
  const { name, email, password } = req.valid.body;

  if (await User.exists({ email })) {
    throw new HttpError(409, 'An account with that email already exists.', { email: 'This email is already registered' });
  }

  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, BCRYPT_COST) });
  setAuthCookie(res, signToken(user));
  res.status(201).json({ user });
});

router.post('/login', loginLimiter, validate({ body: loginBody }), async (req, res) => {
  const { email, password } = req.valid.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? getDummyHash());
  if (!user || !passwordOk) throw new HttpError(401, 'Incorrect email or password.');

  setAuthCookie(res, signToken(user));
  res.json({ user });
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

// Always answers 200: { user: null } just means "not signed in".
router.get('/me', (req, res) => {
  res.json({ user: req.user ?? null });
});

export default router;