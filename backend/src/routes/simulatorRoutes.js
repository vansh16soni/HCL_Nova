const express = require('express');
const router = express.Router();
const simulatorController = require('../controllers/simulatorController');

router.post('/scenario', simulatorController.runSimulation);
router.get('/projections', simulatorController.getProjections);
router.get('/:id', simulatorController.getSimulation);

module.exports = router;
