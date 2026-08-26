const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');

router.post('/diagnose', doctorController.diagnose);
router.get('/diagnoses', doctorController.getDiagnoses);
router.get('/diagnoses/:id', doctorController.getDiagnosis);
router.post('/mistake', doctorController.trackMistake);
router.post('/mistake/track', doctorController.trackMistake);
router.get('/mistakes', doctorController.getMistakes);

module.exports = router;
