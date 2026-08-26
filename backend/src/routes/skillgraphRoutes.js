// API spec section 5 uses "/skillgraph" (singular resource path) rather than "/skills/graph".
// Kept as a thin alias router so both the master-prompt paths and the spec paths work.
const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');

router.get('/', skillController.getSkillGraph);
router.get('/node/:id', skillController.getSkillNode);
router.get('/path/:from/:to', skillController.getPathBetweenSkills);
router.get('/gaps', skillController.getSkillGaps);

module.exports = router;
