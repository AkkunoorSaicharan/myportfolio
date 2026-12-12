import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { ensureSeeded } from './seed/seedData.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

const app = express();

let seededOnce = false;

export async function ensureDbReady() {
  const connected = await connectDB();
  if (connected && !seededOnce) {
    await ensureSeeded();
    seededOnce = true;
  }
  return connected;
}

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN
      ? process.env.CLIENT_ORIGIN.split(',').map((s) => s.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Ensure MongoDB connection and initial seed on serverless cold starts
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureDbReady();
  } catch (err) {
    console.warn('[API] DB initialization warning:', err.message);
  }
  next();
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/contact', contactRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error.',
  });
});

export default app;
