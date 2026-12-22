import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { config } from '../config.js';
import { Image } from '../models/Image.js';

const router = Router();
const NAME_RE = /^[a-f0-9-]{36}\.webp$/;

// Serves a product photo: /uploads/<name>.webp
router.get('/:name', async (req, res) => {
  const { name } = req.params;
  if (!NAME_RE.test(name)) return res.status(404).end();

  const image = await Image.findOne({ name });
  if (image) {
    res.set({
      'Content-Type': 'image/webp',
      'Content-Length': image.data.length,
      'Cache-Control': 'public, max-age=604800, immutable',
    });
    return res.send(image.data);
  }

  // Photos uploaded before this change were saved as files on disk.
  const file = path.join(config.uploadDir, name);
  if (fs.existsSync(file)) return res.sendFile(file, { maxAge: '7d' });

  res.status(404).end();
});

export default router;