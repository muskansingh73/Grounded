import { HttpError } from '../utils/HttpError.js';

function check(schema, value) {
  const result = schema.safeParse(value);
  if (result.success) return result.data;

  const fields = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  throw new HttpError(400, 'Please check the highlighted fields.', fields);
}

// Checks the request against zod schemas and puts the clean result in req.valid.
// Anything not in the schema is dropped, and values must be the right type, so
// a query like ?category[$ne]=x is rejected instead of reaching the database.
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  for (const part of ['body', 'query', 'params']) {
    if (schemas[part]) req.valid[part] = check(schemas[part], req[part]);
  }
  next();
};