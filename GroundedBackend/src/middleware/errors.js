import { config } from '../config.js';
import { HttpError } from '../utils/HttpError.js';

export function notFound(_req, _res, next) {
  next(new HttpError(404, 'That address does not exist.'));
}

// Turns every kind of error into the same JSON shape: { error: { message, fields? } }
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, fields: err.fields } });
  }

  // Duplicate value in a unique field (email, product name, order number)
  if (err?.code === 11000) {
    const text = `${err.message} ${JSON.stringify(err.keyPattern ?? {})}`;
    let message = 'That already exists.';
    if (/email/.test(text)) message = 'An account with that email already exists.';
    if (/nameKey/.test(text)) message = 'A product with this name already exists.';
    return res.status(409).json({ error: { message } });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request body is not valid JSON.' } });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'The request is too large.' } });
  }
  if (err?.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'That image is too large (5 MB at most).' : 'The upload was not accepted.';
    return res.status(400).json({ error: { message } });
  }
  if (err?.name === 'CastError' || err?.name === 'ValidationError') {
    // While developing, show which field the database objected to.
    if (!config.isProd) console.warn(`Database validation failed: ${err.message}`);
    return res.status(400).json({ error: { message: 'Some of the information sent is not valid.' } });
  }

  // Anything else is our bug: log it, but never show details to the visitor.
  console.error(err);
  res.status(500).json({
    error: { message: config.isProd ? 'Something went wrong on our side.' : `Server error: ${err?.message}` },
  });
}