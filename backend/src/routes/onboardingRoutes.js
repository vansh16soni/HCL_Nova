const express = require('express');
const router = express.Router();
const onboardingController = require('../controllers/onboardingController');

router.post('/goal', onboardingController.submitGoal);
router.post('/clarify', onboardingController.submitClarifyAnswers);
router.post('/profile', onboardingController.submitProfile);
router.post('/complete', onboardingController.complete);

module.exports = router;
