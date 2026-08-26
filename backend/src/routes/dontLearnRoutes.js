const express = require('express');
const router = express.Router();
const dontLearnController = require('../controllers/dontLearnController');

router.get('/recommendations', dontLearnController.getRecommendations);
router.get('/exclusions', dontLearnController.getExclusions);

module.exports = router;
