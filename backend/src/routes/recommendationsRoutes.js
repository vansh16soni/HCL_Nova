const express = require('express');
const router = express.Router();
const recommendationsController = require('../controllers/recommendationsController');

router.get('/courses', recommendationsController.getCourses);
router.get('/projects', recommendationsController.getProjects);
router.get('/resources', recommendationsController.getResources);
router.post('/feedback', recommendationsController.submitFeedback);

module.exports = router;
