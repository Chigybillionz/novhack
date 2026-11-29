const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getFinancialSummary,
  createTransaction,
  lookupMerchant,
  transferToMerchant,
} = require('../controllers/TransactionController');
const { protect, protectOrEmail } = require('../middleware/authMiddleware');

router.route('/financial-summary').get(protect, getFinancialSummary);
router.route('/lookup-merchant').get(protectOrEmail, lookupMerchant);
router.route('/transfer').post(protectOrEmail, transferToMerchant);
router.route('/').get(protect, getTransactions).post(protect, createTransaction);

module.exports = router;
