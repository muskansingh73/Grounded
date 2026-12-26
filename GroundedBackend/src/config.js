import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

dotenv.config({ quiet: true });

export const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Empty lines in .env (like SMTP_HOST=) count as "not set".
const env = Object.fromEntries(Object.entries(process.env).filter(([, value]) => value !== ''));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_DAYS: z.coerce.number().int().min(1).max(90).default(7),

  // Where the website runs. Several origins can be separated by commas.
  CLIENT_ORIGIN: z.string().default('https://grounded-chi.vercel.app'),
  SITE_URL: z.string().default('https://grounded-chi.vercel.app'),
  // How many proxies sit in front of the server (0 on your own computer).
  // On Render behind the Vercel site, use 2.
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  // "demo" marks card/UPI orders as paid without taking money. Real payments come later.
  PAYMENT_MODE: z.enum(['demo']).default('demo'),

  UPLOAD_DIR: z.string().default('uploads'),

  // Used only by `npm run seed`
  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),

  // Email. Use ONE of: Brevo (works on Render), SMTP (works on your computer),
  // or neither (emails are printed in the terminal).
  MAIL_FROM: z.string().default('Grounded Coffee <orders@grounded.example>'),
  BREVO_API_KEY: z.string().optional(),
  BREVO_API_URL: z.string().default('https://api.brevo.com/v3/smtp/email'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
});

const parsed = schema.safeParse(env);

if (!parsed.success) {
  console.error('\nThe server cannot start because of problems in your .env file:\n');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  console.error('\nCopy .env.example to .env and fill it in.\n');
  process.exit(1);
}

const values = parsed.data;
const smtpReady = Boolean(values.SMTP_HOST && values.SMTP_USER && values.SMTP_PASS);

export const config = {
  ...values,
  isProd: values.NODE_ENV === 'production',
  uploadDir: path.resolve(serverRoot, values.UPLOAD_DIR),
  clientOrigins: values.CLIENT_ORIGIN
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean),
  smtpReady,
  emailMode: values.BREVO_API_KEY ? 'brevo' : smtpReady ? 'smtp' : 'console',
};