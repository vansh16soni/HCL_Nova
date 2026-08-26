const skillGraphService = require('../services/skillGraphService');
const SkillNode = require('../models/SkillGraph');

class SkillController {
  async getSkillGraph(req, res) {
    try {
      const graph = await skillGraphService.getSkillGraph(req.user.id);
      res.json({ success: true, data: graph });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getSkillNode(req, res) {
    try {
      const node = await SkillNode.findById(req.params.id).catch(() => null) || await SkillNode.findOne({ name: req.params.id });
      if (!node) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Skill node not found' } });
      res.json({ success: true, data: node });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async getSkillGaps(req, res) {
    try {
      const gaps = await skillGraphService.identifyGaps(req.user.id);
      res.json({ success: true, data: gaps });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPathBetweenSkills(req, res) {
    try {
      const { from, to } = req.params;
      const path = await skillGraphService.findPathBetweenSkills(from, to);
      res.json({ success: true, data: path });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async addSkillNode(req, res) {
    try {
      const node = new SkillNode(req.body);
      await node.save();
      res.status(201).json({ success: true, message: 'Skill node created successfully', data: node });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateSkillNode(req, res) {
    try {
      const node = await SkillNode.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true });
      if (!node) return res.status(404).json({ success: false, message: 'Skill node not found' });
      res.json({ success: true, message: 'Skill node updated successfully', data: node });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new SkillController();
