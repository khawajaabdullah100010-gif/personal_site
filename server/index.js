import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import { seedPackages } from './seed/packages.js';
import contactRoutes from './routes/contact.js';
import subscribeRoutes from './routes/subscribe.js';
import packageRoutes from './routes/packages.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST'],
}));

app.use(express.json({ limit: '32kb' }));

app.use((req, _res, next) => {
  console.info(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

const formLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions. Please wait a few minutes.' },
});

app.use('/api', apiLimiter);

// ── Routes ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API is running' });
});

app.use('/api/contact', formLimiter, contactRoutes);
app.use('/api/subscribe', formLimiter, subscribeRoutes);
app.use('/api/packages', packageRoutes);

app.use('/api/*', notFound);
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────
async function start() {
  try {
    await connectDB();
    await seedPackages();

    app.listen(PORT, () => {
      console.info(`[Server] Express API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
}

start();
