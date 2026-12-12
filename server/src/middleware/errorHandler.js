import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/** Converts known error types into a consistent `{ error: { message, details } }` response. */
export function errorHandler(err, _req, res, _next) {
  let error = err;

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    error = ApiError.badRequest('Validation failed', details);
  } else if (err instanceof mongoose.Error.CastError) {
    error = ApiError.badRequest(`Invalid value for ${err.path}`);
  } else if (err?.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    error = ApiError.conflict(`An account with this ${field} already exists`);
  } else if (err?.type === 'entity.parse.failed') {
    error = ApiError.badRequest('Malformed JSON body');
  } else if (err?.type === 'entity.too.large') {
    error = new ApiError(413, 'Request body is too large');
  }

  const status = error instanceof ApiError ? error.statusCode : 500;
  if (status >= 500 && !env.isTest) console.error('[error]', err);

  res.status(status).json({
    error: {
      message: status >= 500 ? 'Something went wrong on our side' : error.message,
      ...(error.details && { details: error.details }),
      ...(status >= 500 && !env.isProduction && { stack: err.stack }),
    },
  });
}
