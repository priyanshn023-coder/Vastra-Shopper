const express = require('express');
const { subscribe, listSubscribers } = require('../controllers/newsletterController');
const { fetchUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/subscribe', subscribe);
router.post('/api/newsletter/subscribe', subscribe);
router.get('/api/newsletter', fetchUser, requireAdmin, listSubscribers);

module.exports = router;
