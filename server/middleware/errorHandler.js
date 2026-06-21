/**
 * Central Express error handler.
 */
export function errorHandler(err, _req, res, _next) {
  console.error('[API Error]', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
  });
}
