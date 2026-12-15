const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  checkPinRequirement,
  requestExport,
  getHistory,
  downloadExport,
} = require('../controllers/PortabilityController');

router.use(protect);
router.get('/check-pin', checkPinRequirement);
router.post('/export', requestExport);
router.get('/history', getHistory);
router.get('/download/:id', downloadExport);

module.exports = router;
