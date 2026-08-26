// API spec section 7: Career Time Machine — thin alias over the simulator service.
const express = require('express');
const router = express.Router();
const simulatorController = require('../controllers/simulatorController');

router.post('/simulate', simulatorController.runSimulation);
router.get('/projection', simulatorController.getProjections);
router.get('/jobprospects', simulatorController.getJobProspects);

module.exports = router;
