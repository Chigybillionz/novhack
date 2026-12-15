const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getDebtors, getDebtorById, updateDebtorPhone, addCreditTransaction, logRepayment, resolveCredit, logReminder } = require('../controllers/DebtorController');

router.use(protect);
router.get('/', getDebtors);
router.get('/:id', getDebtorById);
router.post('/credit', addCreditTransaction);
router.post('/:id/repay', logRepayment);
router.post('/:id/resolve', resolveCredit);
router.post('/:id/remind', logReminder);
router.patch('/:id/phone', updateDebtorPhone);

module.exports = router;
