const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { getRuntimeEnv } = require('./config/runtimeEnv');
const { corsOptions } = require('./config/cors');
const { verifySmtpConnection } = require('./config/email');
const { mongoSanitizeMiddleware, notFoundHandler, errorHandler } = require('./middleware/sanitize');
const { ensurePublicCatalogSeeded } = require('./utils/seedCatalog');

const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const studentRoutes = require('./routes/studentRoutes');
const clientRoutes = require('./routes/clientRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const fileRoutes = require('./routes/fileRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userWorkspaceRoutes = require('./routes/userWorkspaceRoutes');

const app = express();

app.set('trust proxy', 1);

// 1. Security Headers & Strict CORS (runs early so CORS headers are attached on errors too)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// 2. Global API Rate Limiting
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please slow down and try again shortly.' },
  })
);

// 3. Parsers & NoSQL Injection Protection
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitizeMiddleware);

// 4. Health Check Endpoint (before DB middleware so diagnostics always respond)
app.get('/api/health', async (_req, res) => {
  let dbConnected = mongoose.connection.readyState === 1;
  let dbError = null;
  const { MONGODB_URI } = getRuntimeEnv();
  if (!dbConnected && MONGODB_URI && !MONGODB_URI.includes('db_password')) {
    try {
      await connectDB();
      dbConnected = mongoose.connection.readyState === 1;
    } catch (err) {
      dbError = err.message;
    }
  }
  const smtp = await verifySmtpConnection();
  res.json({
    success: true,
    service: 'HelperImmerse API',
    environment: process.env.NODE_ENV || 'development',
    database: {
      connected: dbConnected,
      readyState: mongoose.connection.readyState,
      ...(dbError ? { error: dbError } : {}),
    },
    smtpConfigured: smtp.configured,
    timestamp: new Date().toISOString(),
  });
});

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'HelperImmerse MERN API Server is running.',
    health: '/api/health',
  });
});

// 5. Ensure MongoDB Atlas connection & initial public catalog on serverless requests
let catalogSeededOnce = false;
app.use('/api', async (_req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: `Database unavailable: ${err.message}`,
    });
  }

  if (!catalogSeededOnce) {
    try {
      await ensurePublicCatalogSeeded();
      catalogSeededOnce = true;
    } catch (seedErr) {
      console.warn('[Catalog Seed Notice]', seedErr.message);
    }
  }
  next();
});

// 6. Feature Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/user', userWorkspaceRoutes);

// 7. 404 & Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
