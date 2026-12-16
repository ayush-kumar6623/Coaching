const express = require('express');
const router = express.Router();
const {
  getDetailsByToken,
  submitParentResponse,
  getAllParentResponses,
  verifyWebhook,
  handleWebhook
} = require('../controllers/parentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/details/:token', getDetailsByToken);
router.post('/respond', submitParentResponse);
router.get('/webhook', verifyWebhook);
router.post('/webhook', handleWebhook);
router.get('/responses', protect, getAllParentResponses);

module.exports = router;
