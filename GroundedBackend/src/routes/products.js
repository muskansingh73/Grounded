import { Router } from 'express';
import { z } from 'zod';
import { Product } from '../models/Product.js';
import { HttpError } from '../utils/HttpError.js';
import { escapeRegex } from '../utils/text.js';
import { validate } from '../middleware/validate.js';
import { objectId } from '../validation/common.js';

const router = Router();

const listQuery = z.object({
  category: z.string().trim().max(30).optional(),
  q: z.string().trim().max(60).optional(),
});

// The public shop: only products the admin has switched on, newest first.
router.get('/', validate({ query: listQuery }), async (req, res) => {
  const { category, q } = req.valid.query;

  const filter = { active: true };
  if (category) filter.type = category;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: pattern }, { type: pattern }, { notes: pattern }];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ products });
});

router.get('/:id', validate({ params: z.object({ id: objectId }) }), async (req, res) => {
  const product = await Product.findOne({ _id: req.valid.params.id, active: true });
  if (!product) throw new HttpError(404, 'That product was not found.');
  res.json({ product });
});

export default router;