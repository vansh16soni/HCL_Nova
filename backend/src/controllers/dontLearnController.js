const dontLearnService = require('../services/dontLearnService');

class DontLearnController {
  async getRecommendations(req, res) {
    try {
      const recommendations = await dontLearnService.getDontLearnRecommendations(req.user.id);
      res.json({ success: true, data: recommendations });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getExclusions(req, res) {
    try {
      const recommendations = await dontLearnService.getDontLearnRecommendations(req.user.id);
      res.json({ success: true, data: recommendations.map((r) => ({ skill: r.skill, reason: r.reason })) });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }
}

module.exports = new DontLearnController();
