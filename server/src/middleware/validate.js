import { ApiError } from '../utils/ApiError.js';

const formatIssues = (issues) =>
  issues.map((issue) => ({ field: issue.path.join('.') || null, message: issue.message }));

/**
 * Validates request parts with Zod schemas. Parsed (coerced, trimmed) values are
 * written to `req.valid.{body,query,params}` so controllers never touch raw input.
 */
export const validate = (schemas) => (req, _res, next) => {
  req.valid ??= {};
  for (const part of ['params', 'query', 'body']) {
    const schema = schemas[part];
    if (!schema) continue;
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      throw ApiError.badRequest('Validation failed', formatIssues(result.error.issues));
    }
    req.valid[part] = result.data;
  }
  next();
};
