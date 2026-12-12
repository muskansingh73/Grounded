import { z } from 'zod';

export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id');

export const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(120);

// bcrypt only reads the first 72 bytes, so longer passwords are refused.
const within72Bytes = (value) => Buffer.byteLength(value, 'utf8') <= 72;

export const newPassword = z
  .string()
  .min(8, 'Use at least 8 characters')
  .refine(within72Bytes, 'Use at most 72 characters');

export const anyPassword = z.string().min(1, 'Enter your password').refine(within72Bytes, 'Password is too long');

export const phone = z
  .string()
  .trim()
  .refine((v) => /^[0-9+()\-\s]{7,20}$/.test(v) && v.replace(/\D/g, '').length >= 7, 'Enter a valid phone number');

export const customer = z.object({
  name: z.string().trim().min(2, 'Enter the full name').max(80),
  email,
  phone,
});

export const address = z.object({
  line1: z.string().trim().min(3, 'Enter the street address').max(120),
  line2: z.string().trim().max(120).default(''),
  city: z.string().trim().min(2, 'Enter the city').max(60),
  state: z.string().trim().min(2, 'Enter the state').max(60),
  postal: z.string().trim().regex(/^[A-Za-z0-9 -]{4,10}$/, 'Enter a valid postal code'),
});

export const promoCode = z.string().trim().max(20).default('');