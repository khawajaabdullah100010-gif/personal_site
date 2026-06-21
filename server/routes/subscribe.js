import { Router } from 'express';
import { Subscriber } from '../models/Subscriber.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res, next) => {
  try {
    const { email } = req.body || {};

    if (!email?.trim() || !EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const normalized = String(email).trim().toLowerCase();
    const existing = await Subscriber.findOne({ email: normalized });

    if (existing) {
      return res.json({
        success: true,
        message: 'You are already subscribed.',
      });
    }

    await Subscriber.create({ email: normalized });

    res.status(201).json({
      success: true,
      message: 'Subscribed successfully.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
