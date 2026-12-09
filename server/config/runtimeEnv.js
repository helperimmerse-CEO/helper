/**
 * Central server-side runtime configuration resolver.
 * Always prioritizes real environment variables (process.env.*) when provided
 * (e.g., local .env or future hosting platforms), with server-only fallbacks
 * for environments where Vercel UI environment variables are not configured.
 *
 * SECURITY NOTICE: Keep your GitHub repository PRIVATE when fallback credentials
 * are present, and move secrets into host environment variables for long-term production.
 */
function getRuntimeEnv() {
  return {
    MONGODB_URI:
      process.env.MONGODB_URI ??
      'mongodb+srv://laxmihelperimmerse_db_user:Lvj08Ac8WfcqOF4e@cluster0.s88wkhp.mongodb.net/helperimmerse?retryWrites=true&w=majority&appName=Cluster0',
    JWT_SECRET:
      process.env.JWT_SECRET ??
      'helperimmerse_server_jwt_secret_key_9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
    EMAIL_USER: process.env.EMAIL_USER ?? 'laxmi.helperimmerse@gmail.com',
    EMAIL_PASSWORD: process.env.EMAIL_PASSWORD ?? 'gcxpbdbvveuklnpg',
    SMTP_HOST: process.env.SMTP_HOST ?? 'smtp.gmail.com',
    SMTP_PORT: Number(process.env.SMTP_PORT ?? 587),
    SMTP_SECURE: (process.env.SMTP_SECURE ?? 'false') === 'true',
  };
}

module.exports = { getRuntimeEnv };
