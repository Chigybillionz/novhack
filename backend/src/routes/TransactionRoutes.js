const express = require('express');
const router = express.Router();
const {
  getTransactions,
  getFinancialSummary,
  createTransaction,
  deleteTransaction,
  deleteRecentCashSales,
  lookupMerchant,
  transferToMerchant,
} = require('../controllers/TransactionController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/financial-summary').get(getFinancialSummary);
router.route('/lookup-merchant').get(lookupMerchant);
router.route('/transfer').post(transferToMerchant);
router.route('/').get(getTransactions).post(createTransaction);
router.route('/recent-cash-sales').delete(deleteRecentCashSales);
router.route('/:id').delete(deleteTransaction);

module.exports = router;
