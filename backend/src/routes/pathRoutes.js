const express = require('express');
const router = express.Router();
const pathController = require('../controllers/pathController');

router.post('/generate', pathController.generatePath);
router.post('/multiple', pathController.generateMultiplePaths);
router.get('/', pathController.getPaths);
router.get('/:id', pathController.getPath);
router.post('/:id/adapt', pathController.adaptPath);
router.post('/:id/adjust', pathController.adaptPath);

module.exports = router;
