const express = require('express');
const router = express.Router();
const {
  transcribeVoice,
  transcribeAndAnalyze,
  getSummaryAudio,
  getCoachSnapshot,
  askBusinessCoach,
} = require('../controllers/AIGeminiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/transcribe-voice', transcribeVoice);
router.post('/analyze-voice', transcribeAndAnalyze);

router.get('/coach', getCoachSnapshot);

router.post('/coach', askBusinessCoach);

router.get('/summary', getSummaryAudio);

router.get('/weekly-summary', getSummaryAudio);

module.exports = router;
