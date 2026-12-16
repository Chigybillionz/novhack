const express = require('express');
const { rateLimit } = require('express-rate-limit');
const router = express.Router();
const { handleSignup, handleLogin, setupPin, verifyPin, checkHasPin, uploadProfilePicture, sendResetCode, verifyResetCode, resetPin, resetUserPassword, sendPasswordResetCode, handleUpdateProfile, handleUpdateCategory, handleUpdateEmail, handleUpdateLanguage, getProfile, handleRequestDeletion, handleCancelDeletion, handleGetDeletionStatus, handleGetProfileMetrics } = require('../controllers/WelcomeAuthController');
const { protect } = require('../middleware/authMiddleware');
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  // Keep strict limits in production. Give local development and tests enough
  // headroom so repeated login/signup checks do not lock the developer out.
  limit: process.env.NODE_ENV === 'production' ? 5 : 1000,
  skip: () => process.env.NODE_ENV === 'test',
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again later.',
    },
  },
});

// Welcome Page Auth Routes
router.post('/signup', authRateLimit, handleSignup);
router.post('/login', authRateLimit, handleLogin);
router.post('/forgot-pin/send-code', authRateLimit, sendResetCode);
router.post('/forgot-pin/verify-code', authRateLimit, verifyResetCode);
router.post('/forgot-pin/reset-pin', authRateLimit, resetPin);
router.post('/forgot-password/send-code', authRateLimit, sendPasswordResetCode);
router.post('/forgot-password/verify-code', authRateLimit, verifyResetCode);
router.post('/forgot-password/reset-password', authRateLimit, resetUserPassword);

router.use(protect);
router.post('/setup-pin', setupPin);
router.post('/verify-pin', authRateLimit, verifyPin);
router.get('/has-pin', checkHasPin);
router.get('/profile', getProfile);
router.put('/profile-picture', uploadProfilePicture);
router.put('/profile', handleUpdateProfile);
router.put('/category', handleUpdateCategory);
router.put('/email', handleUpdateEmail);
router.put('/language', handleUpdateLanguage);
router.post('/request-deletion', handleRequestDeletion);
router.post('/cancel-deletion', handleCancelDeletion);
router.get('/deletion-status', handleGetDeletionStatus);
router.get('/profile-metrics', handleGetProfileMetrics);

module.exports = router;

