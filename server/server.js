require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { ensurePublicCatalogSeeded } = require('./utils/seedCatalog');
const { verifySmtpConnection } = require('./config/email');

const PORT = Number(process.env.PORT || 5000);

async function startLocalServer() {
  app.listen(PORT, () => {
    console.log(`[Startup] HelperImmerse API listening on http://localhost:${PORT}`);
  });

  try {
    await connectDB();
    await ensurePublicCatalogSeeded();
  } catch (err) {
    console.warn(`[Startup] MongoDB connection notice: ${err.message}`);
    console.warn('[Startup] /api routes will report 503 until MongoDB Atlas is reachable.');
  }

  const smtp = await verifySmtpConnection();
  console.log(`[Startup] SMTP status: configured=${smtp.configured}, verified=${smtp.verified}`);
}

if (require.main === module) {
  startLocalServer();
}

module.exports = app;
