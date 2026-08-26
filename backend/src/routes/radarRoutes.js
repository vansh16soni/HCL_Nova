const express = require('express');
const router = express.Router();
const radarController = require('../controllers/radarController');

router.get('/demand', radarController.getDemandData);
router.get('/trends', radarController.getTrends);
router.get('/emerging', radarController.getEmergingSkills);

module.exports = router;
