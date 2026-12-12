import { Router } from 'express';
import { z } from 'zod';
import { Product } from '../../models/Product.js';
import { HttpError } from '../../utils/HttpError.js';
import { validate } from '../../middleware/validate.js';
import { IMAGE_URL_RE, removeImage } from '../../services/uploads.js';
import { objectId } from '../../validation/common.js';

const router = Router();

const fields = z.object({
  name: z.string().trim().min(2, 'Enter a product name').max(80).transform((s) => s.replace(/\s+/g, ' ')),
  type: z.string().trim().min(2, 'Enter a category').max(30),
  notes: z.string().trim().min(8, 'Write a short description (at least 8 characters)').max(160),
  strength: z.number().int().min(1).max(3),
  price: z.number('Enter a price').min(0.01, 'Enter a price above 0').max(10000),
  icon: z.enum(['espresso', 'cappuccino', 'filter', 'coldbrew']),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #5C3A26'),
  image: z.string().refine((v) => v === '' || IMAGE_URL_RE.test(v), 'Upload the photo first, then save'),
  featured: z.boolean(),
  active: z.boolean(),
});

// Creating: only the basics are required, the rest has defaults in the model.
const createBody = fields.partial({ icon: true, accent: true, image: true, featured: true, active: true });
// Editing: send only what changed.
const patchBody = fields.partial();
const idParams = z.object({ id: objectId });

router.get('/', async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json({ products });
});

router.post('/', validate({ body: createBody }), async (req, res) => {
  const body = req.valid.body;
  const product = await Product.create({ ...body, nameKey: body.name.toLowerCase() });
  res.status(201).json({ product });
});

router.patch('/:id', validate({ params: idParams, body: patchBody }), async (req, res) => {
  const product = await Product.findById(req.valid.params.id);
  if (!product) throw new HttpError(404, 'That product was not found.');

  const patch = req.valid.body;
  const oldImage = product.image;

  product.set(patch);
  if (patch.name) product.nameKey = patch.name.toLowerCase();
  await product.save();

  // A new photo replaces the old one: delete the old file so it does not pile up.
  if (patch.image !== undefined && patch.image !== oldImage) await removeImage(oldImage);

  res.json({ product });
});

router.delete('/:id', validate({ params: idParams }), async (req, res) => {
  const product = await Product.findByIdAndDelete(req.valid.params.id);
  if (!product) throw new HttpError(404, 'That product was not found.');
  await removeImage(product.image);
  res.json({ ok: true });
});

export default router;