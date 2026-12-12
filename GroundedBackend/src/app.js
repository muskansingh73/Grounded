import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config.js';
import { dbConnected } from './db.js';
import { loadUser } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { apiLimiter, originCheck } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import settingsRoutes from './routes/settings.js';
import adminRoutes from './routes/admin/index.js';

export const app = express();

app.set('trust proxy', config.TRUST_PROXY);
app.disable('x-powered-by');

// Security headers. Images are allowed to load from other origins (the website runs on another port).
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.clientOrigins, credentials: true }));
if (config.NODE_ENV !== 'test') app.use(morgan(config.isProd ? 'combined' : 'dev'));

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Product photos
app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', index: false, dotfiles: 'ignore' }));

app.use('/api', apiLimiter, originCheck, loadUser);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: dbConnected(), email: config.smtpReady ? 'smtp' : 'console', payments: config.PAYMENT_MODE });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', notFound);
app.use(errorHandler);