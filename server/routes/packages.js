import { Router } from 'express';
import { Package } from '../models/Package.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const packages = await Package.find().sort({ sortOrder: 1 }).lean();

    res.json(
      packages.map(({ id, name, price, period, description, features, featured, badge }) => ({
        id,
        name,
        price,
        period,
        description,
        features,
        featured,
        badge,
      }))
    );
  } catch (err) {
    next(err);
  }
});

export default router;
