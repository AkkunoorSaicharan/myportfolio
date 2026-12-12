import { Router } from 'express';
import Message from '../models/Message.js';
import { isDbConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public: submit a new contact message into MongoDB
router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!subject) {
      return res.status(400).json({ error: 'Subject is required.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters.' });
    }

    if (!isDbConnected()) {
      return res.status(503).json({
        error: 'Database offline. Message was not saved to MongoDB.',
      });
    }

    const saved = await Message.create({ name, email, subject, message });
    return res.status(201).json({
      message: 'Message saved to database.',
      data: saved,
    });
  } catch (err) {
    return next(err);
  }
});

// Protected: list all inbox messages
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ error: 'MongoDB is not connected.' });
    }

    const statusFilter = req.query.status;
    const query =
      statusFilter && ['unread', 'read', 'archived'].includes(statusFilter)
        ? { status: statusFilter }
        : {};

    const [messages, unreadCount] = await Promise.all([
      Message.find(query).sort({ createdAt: -1 }).lean(),
      Message.countDocuments({ status: 'unread' }),
    ]);

    return res.json({ messages, unreadCount });
  } catch (err) {
    return next(err);
  }
});

// Protected: update message status (read / unread / archived)
router.patch('/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ error: 'MongoDB is not connected.' });
    }

    const { status } = req.body;
    if (!['unread', 'read', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'Invalid message status.' });
    }

    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    return res.json({ message: updated });
  } catch (err) {
    return next(err);
  }
});

// Protected: delete a message
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ error: 'MongoDB is not connected.' });
    }

    const deleted = await Message.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    return res.json({ deletedId: req.params.id });
  } catch (err) {
    return next(err);
  }
});

export default router;
