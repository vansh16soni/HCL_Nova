const learningDoctorService = require('../services/learningDoctorService');
const Diagnosis = require('../models/Diagnosis');
const Mistake = require('../models/Mistake');

class DoctorController {
  async diagnose(req, res) {
    try {
      const { problem } = req.body;
      const diagnosis = await learningDoctorService.diagnoseProblem(req.user.id, problem);
      res.status(201).json({ success: true, message: 'Diagnosis complete', data: diagnosis });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getDiagnoses(req, res) {
    try {
      const diagnoses = await Diagnosis.find({ userId: req.user.id }).sort({ createdAt: -1 });
      res.json({ success: true, data: diagnoses });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getDiagnosis(req, res) {
    try {
      const diagnosis = await Diagnosis.findOne({ _id: req.params.id, userId: req.user.id });
      if (!diagnosis) return res.status(404).json({ success: false, message: 'Diagnosis not found' });
      res.json({ success: true, data: diagnosis });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async trackMistake(req, res) {
    try {
      const result = await learningDoctorService.trackMistake(req.user.id, req.body);
      res.status(201).json({ success: true, message: 'Mistake tracked successfully', data: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getMistakes(req, res) {
    try {
      const mistakes = await Mistake.find({ userId: req.user.id }).sort({ createdAt: -1 });
      res.json({ success: true, data: mistakes });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new DoctorController();
