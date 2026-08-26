const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/', dashboardController.getDashboardData);
router.get('/progress', dashboardController.getProgress);
router.get('/skills', dashboardController.getSkillsSummary);
router.get('/doctor', dashboardController.getDoctorSummary);
router.get('/paths', dashboardController.getPathsSummary);

module.exports = router;
