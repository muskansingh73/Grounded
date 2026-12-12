import { Router } from 'express';
import { getSeo } from '../services/seo.js';

const router = Router();

// The website reads this once on load and writes the tags into the page <head>.
router.get('/seo', async (_req, res) => {
  res.json(await getSeo());
});

export default router;