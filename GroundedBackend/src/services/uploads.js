import crypto from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import { Image } from '../models/Image.js';
import { HttpError } from '../utils/HttpError.js';

export const IMAGE_URL_RE = /^\/uploads\/[a-f0-9-]{36}\.webp$/;

// Checks the first bytes of the file. The file name and the browser's
// "content type" can both be faked, the bytes cannot.
function looksLikeImage(buf) {
  const startsWith = (...bytes) => bytes.every((b, i) => buf[i] === b);
  return (
    startsWith(0xff, 0xd8, 0xff) || // JPEG
    startsWith(0x89, 0x50, 0x4e, 0x47) || // PNG
    startsWith(0x47, 0x49, 0x46, 0x38) || // GIF
    (startsWith(0x52, 0x49, 0x46, 0x46) && buf.subarray(8, 12).toString('ascii') === 'WEBP') // WebP
  );
}

// Re-encodes the upload as a smaller WebP (longest side 1000px) and stores it
// in MongoDB. Re-encoding also throws away anything hidden inside the original.
export async function saveImage(buffer) {
  if (!looksLikeImage(buffer)) {
    throw new HttpError(400, 'Please upload a JPEG, PNG, WebP or GIF image.');
  }

  let data;
  try {
    data = await sharp(buffer, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new HttpError(400, 'That file could not be read as an image.');
  }

  const name = `${crypto.randomUUID()}.webp`;
  await Image.create({ name, data });
  return `/uploads/${name}`;
}

export async function removeImage(url) {
  if (!url || !IMAGE_URL_RE.test(url)) return;
  await Image.deleteOne({ name: path.basename(url) });
}