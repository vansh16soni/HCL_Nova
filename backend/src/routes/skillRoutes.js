const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');

router.get('/graph', skillController.getSkillGraph);
router.get('/gaps', skillController.getSkillGaps);
router.get('/path/:from/:to', skillController.getPathBetweenSkills);
router.post('/graph', skillController.addSkillNode);
router.put('/graph/:id', skillController.updateSkillNode);

module.exports = router;
