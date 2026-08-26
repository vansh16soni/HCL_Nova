const SkillNode = require('../models/SkillGraph');
const JobMarketData = require('../models/JobMarketData');

class RadarController {
  async getDemandData(req, res) {
    try {
      const { domain, location } = req.query;
      const query = {};
      if (domain) query.domain = domain;
      if (location) query.location = location;

      const marketData = await JobMarketData.find(query);
      const skills = await SkillNode.find();

      const demandData = skills.map((skill) => {
        const market = marketData.find((m) => m.skillsRequired && m.skillsRequired.includes(skill.name));
        return {
          skill: skill.name,
          demandScore: market ? market.demandScore : skill.demandScore || 50,
          growthRate: skill.growthRate || 0,
          category: skill.category || 'General',
          marketData: market || null,
        };
      });

      res.json({ success: true, data: demandData });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTrends(req, res) {
    try {
      const skills = await SkillNode.find().sort({ growthRate: -1 }).limit(10);
      res.json({ success: true, data: skills.map((s) => ({ name: s.name, growthRate: s.growthRate || 0, demandScore: s.demandScore || 50, category: s.category || 'General' })) });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getEmergingSkills(req, res) {
    try {
      const skills = await SkillNode.find({ growthRate: { $gt: 10 }, demandScore: { $lt: 60 } }).sort({ growthRate: -1 }).limit(10);
      res.json({ success: true, data: skills.map((s) => ({ name: s.name, growthRate: s.growthRate || 0, demandScore: s.demandScore || 50, category: s.category || 'General' })) });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new RadarController();
