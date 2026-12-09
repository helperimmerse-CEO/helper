/**
 * Recursively strips MongoDB operator keys ($..., keys containing .) to prevent NoSQL injection.
 */
function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object' && !(value instanceof Date) && !Buffer.isBuffer(value)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

function mongoSanitizeMiddleware(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  let message = err.message || 'Internal server error';

  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || {});
    message = `Duplicate value for ${duplicateFields.join(', ') || 'unique field'}.`;
  } else if (err.name === 'CastError') {
    message = `Invalid identifier format for ${err.path}.`;
  } else if (err.name === 'MulterError') {
    message = `File upload error: ${err.message}`;
  }

  if (statusCode >= 500) {
    console.error('[Server Error]', err.message);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500 ? { stack: err.stack } : {}),
  });
}

module.exports = {
  mongoSanitizeMiddleware,
  asyncHandler,
  notFoundHandler,
  errorHandler,
};
