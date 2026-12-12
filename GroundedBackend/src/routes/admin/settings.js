import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { getSeo, saveSeo, seoSchema } from '../../services/seo.js';

const router = Router();

router.get('/seo', async (_req, res) => {
  res.json(await getSeo());
});

router.put('/seo', validate({ body: seoSchema }), async (req, res) => {
  res.json(await saveSeo(req.valid.body));
});

export default router;