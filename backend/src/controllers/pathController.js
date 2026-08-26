const backwardLearningService = require('../services/backwardLearningService');
const adaptiveRoadmapService = require('../services/adaptiveRoadmapService');
const LearningPath = require('../models/LearningPath');
const Profile = require('../models/Profile');

class PathController {
  constructor() {
    this.generateMultiplePaths = this.generateMultiplePaths.bind(this);
    this.getPathLabel = this.getPathLabel.bind(this);
    this.getPathDescription = this.getPathDescription.bind(this);
  }

  async generatePath(req, res) {
    try {
      const userId = req.user.id;
      const { targetJob, currentSkills } = req.body;

      let profile = await Profile.findOne({ userId });
      if (!profile) {
        profile = new Profile({ userId, targetJob, currentSkills: (currentSkills || []).map((n) => ({ name: n })) });
        await profile.save();
      }

      const path = await backwardLearningService.generateBackwardPath(
        userId,
        targetJob || profile.targetJob,
        currentSkills || profile.currentSkills.map((s) => s.name || s)
      );

      const learningPath = new LearningPath({
        userId,
        name: `Path to ${targetJob || profile.targetJob}`,
        description: `Personalized learning path to become a ${targetJob || profile.targetJob}`,
        targetJob: targetJob || profile.targetJob,
        courses: path.courses.map((c, index) => ({ courseId: c._id || c.id || `course-${index}`, order: c.order ?? index })),
        milestones: path.milestones,
        estimatedTotalHours: path.estimatedTotalHours,
        status: 'draft',
      });

      await learningPath.save();

      res.status(201).json({ success: true, message: 'Learning path generated successfully', data: { path: learningPath, details: path } });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPaths(req, res) {
    try {
      const paths = await LearningPath.find({ userId: req.user.id });
      res.json({ success: true, data: paths });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPath(req, res) {
    try {
      const path = await LearningPath.findOne({ _id: req.params.id, userId: req.user.id });
      if (!path) return res.status(404).json({ success: false, message: 'Learning path not found' });
      res.json({ success: true, data: path });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async adaptPath(req, res) {
    try {
      const { recentProgress } = req.body;
      const result = await adaptiveRoadmapService.adaptRoadmap(req.user.id, req.params.id, recentProgress);
      res.json({ success: true, message: 'Path adapted successfully', data: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async generateMultiplePaths(req, res) {
    try {
      const userId = req.user.id;
      const { targetJob, currentSkills } = req.body;
      const pathTypes = ['theory-first', 'project-based', 'career-focused'];
      const paths = [];

      for (const type of pathTypes) {
        const path = await backwardLearningService.generateBackwardPath(userId, targetJob, currentSkills, type);
        paths.push({ type, ...path, label: this.getPathLabel(type), description: this.getPathDescription(type) });
      }

      res.json({ success: true, data: paths });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  getPathLabel(type) {
    return { 'theory-first': 'Theory-First', 'project-based': 'Project-Based', 'career-focused': 'Career-Focused' }[type] || type;
  }

  getPathDescription(type) {
    return {
      'theory-first': 'Build strong theoretical foundation first',
      'project-based': 'Learn by building real projects',
      'career-focused': 'Optimized for specific career roles',
    }[type] || '';
  }
}

module.exports = new PathController();
