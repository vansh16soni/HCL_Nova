const simulatorService = require('../services/simulatorService');
const Simulation = require('../models/Simulation');

class SimulatorController {
  async runSimulation(req, res) {
    try {
      const { scenario } = req.body;
      if (!scenario) return res.status(400).json({ success: false, message: 'Scenario is required' });
      const result = await simulatorService.runSimulation(req.user.id, scenario);
      res.status(201).json({ success: true, message: 'Simulation completed', data: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getSimulation(req, res) {
    try {
      const simulation = await Simulation.findOne({ _id: req.params.id, userId: req.user.id });
      if (!simulation) return res.status(404).json({ success: false, message: 'Simulation not found' });
      res.json({ success: true, data: simulation });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getProjections(req, res) {
    try {
      const simulation = await Simulation.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
      if (!simulation) return res.status(404).json({ success: false, message: 'No simulation found. Run a simulation first.' });
      res.json({ success: true, data: { salaryProjection: simulation.salaryProjection, jobProspects: simulation.jobProspects } });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getJobProspects(req, res) {
    try {
      const simulation = await Simulation.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
      if (!simulation) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'No simulation found. Run a simulation first.' } });
      res.json({ success: true, data: simulation.jobProspects });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }
}

module.exports = new SimulatorController();
