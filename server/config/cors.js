// =================================================
// update frontend url
// PASTE YOUR DEPLOYED FRONTEND URL HERE
// Example format: https://your-frontend.vercel.app
// =================================================
const DEPLOYED_FRONTEND_URL = 'https://helperimmerse.in';

function getAllowedOrigins() {
  const origins = new Set([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://helperimmerse.in',
    'https://www.helperimmerse.in',
    'https://helper-client.vercel.app',
  ]);

  if (DEPLOYED_FRONTEND_URL) {
    origins.add(DEPLOYED_FRONTEND_URL.replace(/\/+$/, ''));
  }

  if (process.env.CLIENT_URL) {
    origins.add(process.env.CLIENT_URL.trim().replace(/\/+$/, ''));
  }

  if (process.env.ADDITIONAL_ALLOWED_ORIGINS) {
    process.env.ADDITIONAL_ALLOWED_ORIGINS.split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean)
      .forEach((o) => origins.add(o));
  }

  return Array.from(origins);
}

const corsOptions = {
  origin(origin, callback) {
    const allowedOrigins = getAllowedOrigins();
    if (!origin) {
      return callback(null, true);
    }
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    const err = new Error(`Origin ${origin} is not allowed by CORS policy.`);
    err.statusCode = 403;
    return callback(err);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Disposition'],
  optionsSuccessStatus: 204,
};

module.exports = {
  corsOptions,
  getAllowedOrigins,
};
