import { Router } from 'express';
import multer from 'multer';
import { HttpError } from '../../utils/HttpError.js';
import { saveImage } from '../../services/uploads.js';

const router = Router();

// Files are kept in memory, checked, shrunk, and only then written to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
});

router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose an image to upload.');
  const url = await saveImage(req.file.buffer);
  res.status(201).json({ url });
});

export default router;