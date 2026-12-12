import { Router } from 'express';
import Portfolio from '../models/Portfolio.js';
import { isDbConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { DEFAULT_PORTFOLIO_DOCUMENT, ensureSeeded } from '../seed/seedData.js';

const router = Router();

const ALLOWED_FIELDS = [
  'brand',
  'fullName',
  'role',
  'status',
  'location',
  'email',
  'phone',
  'socials',
  'hero',
  'about',
  'skills',
  'projects',
  'education',
  'strengths',
];

// Public: get active portfolio content
router.get('/', async (_req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(200).json({
        source: 'fallback',
        portfolio: DEFAULT_PORTFOLIO_DOCUMENT,
      });
    }

    let portfolio = await Portfolio.findOne({ key: 'primary' }).lean();
    if (!portfolio) {
      await ensureSeeded();
      portfolio = await Portfolio.findOne({ key: 'primary' }).lean();
    }

    return res.json({
      source: 'mongodb',
      portfolio,
    });
  } catch (err) {
    return next(err);
  }
});

// Protected: update portfolio content (full or partial sections)
router.put('/', requireAdmin, async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        error: 'MongoDB is not connected. Cannot persist changes.',
      });
    }

    const updates = {};
    for (const field of ALLOWED_FIELDS) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid portfolio fields provided.' });
    }

    const updated = await Portfolio.findOneAndUpdate(
      { key: 'primary' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.json({
      message: 'Portfolio updated in MongoDB.',
      portfolio: updated,
    });
  } catch (err) {
    return next(err);
  }
});

// Protected: restore default resume seed data
router.post('/reset', requireAdmin, async (_req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ error: 'MongoDB is not connected.' });
    }

    const resetDoc = await Portfolio.findOneAndUpdate(
      { key: 'primary' },
      { $set: DEFAULT_PORTFOLIO_DOCUMENT },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.json({
      message: 'Portfolio restored to default resume data.',
      portfolio: resetDoc,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
