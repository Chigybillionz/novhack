const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');

const logger = require('./utils/logger');
const welcomeAuthRoutes = require('./routes/WelcomeAuthRoutes');
const transactionRoutes = require('./routes/TransactionRoutes');
const debtorRoutes = require('./routes/DebtorRoutes');
const notificationRoutes = require('./routes/NotificationRoutes');
const portabilityRoutes = require('./routes/PortabilityRoutes');
const aiRoutes = require('./routes/AIRoutes');
const savingsRoutes = require('./routes/SavingsRoutes');

const app = express();
app.set('trust proxy', 1);
const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://localhost:5173',
  ...(process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
]);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(
  ['/api/ai/analyze-voice', '/api/ai/transcribe-voice', '/api/ai/coach'],
  express.json({ limit: '10mb' })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '100kb', extended: true }));

app.use((req, res, next) => {
  logger.info(`${req.method} API request`);
  next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Stockpile Backend API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
    timestamp: new Date(),
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

app.use('/api/welcome-auth', welcomeAuthRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/debtors', debtorRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/portability', portabilityRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/savings', savingsRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.path}`,
    },
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number(error.status || error.statusCode) || 500;
  const safeStatus = status >= 400 && status < 600 ? status : 500;
  const message = safeStatus >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : error.message || 'Internal server error';
  logger.error('Request failed', { name: error.name, status: safeStatus });

  return res.status(safeStatus).json({
    error: {
      code: safeStatus >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',
      message,
    },
  });
});

module.exports = app;
