const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const logger = require('./utils/logger');

function validateEnvironment() {
  const required = ['JWT_SECRET', 'GEMINI_API_KEY'];
  const missing = required.filter((name) => !process.env[name]);

  if (process.env.NODE_ENV === 'production' && !process.env.MONGO_URI) {
    missing.push('MONGO_URI');
  }

  if (missing.length) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  }
}

async function startServer() {
  validateEnvironment();

  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/marketpulse';
  await mongoose.connect(mongoUri);
  logger.info('Connected to MongoDB');

  const port = Number(process.env.PORT) || 5000;
  const server = app.listen(port, '0.0.0.0', () => {
    logger.info(`Server is running on port ${port}`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received; shutting down`);
    server.close(async (error) => {
      if (error) {
        logger.error('HTTP server shutdown failed', error);
        process.exitCode = 1;
      }

      try {
        await mongoose.disconnect();
      } catch (disconnectError) {
        logger.error('MongoDB shutdown failed', disconnectError);
        process.exitCode = 1;
      }
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
  server.on('error', (error) => {
    logger.error('HTTP server error', error);
    process.exitCode = 1;
  });

  return server;
}

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
  process.exit(1);
});

if (require.main === module) {
  startServer().catch((error) => {
    logger.error('Server startup failed', error);
    process.exitCode = 1;
  });
}

module.exports = { startServer, validateEnvironment };
