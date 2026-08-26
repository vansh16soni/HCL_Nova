const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const skillController = require('../controllers/skillController');

router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);
router.get('/skills', profileController.getProfile); // FR-008: currentSkills live on the profile
router.get('/gaps', skillController.getSkillGaps); // API spec 3: GET /profile/gaps
router.post('/onboarding', profileController.completeOnboarding);
router.get('/assessment', profileController.getAssessment);
router.post('/assessment', profileController.submitAssessment);
router.delete('/', profileController.deleteAccount); // NFR-012: GDPR deletion

module.exports = router;
