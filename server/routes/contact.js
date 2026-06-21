import { Router } from 'express';
import { Contact } from '../models/Contact.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, budget, message } = req.body || {};

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
    }

    if (!EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const contact = await Contact.create({
      name:    String(name).trim(),
      email:   String(email).trim().toLowerCase(),
      phone:   phone ? String(phone).trim() : '',
      budget:  budget ? String(budget).trim() : '',
      message: String(message).trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been received.',
      id:      contact._id.toString(),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
