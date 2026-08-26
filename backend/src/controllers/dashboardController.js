const Profile = require('../models/Profile');
const LearningPath = require('../models/LearningPath');
const Progress = require('../models/Progress');
const Diagnosis = require('../models/Diagnosis');
const Course = require('../models/Course');
const dontLearnService = require('../services/dontLearnService');
const skillGraphService = require('../services/skillGraphService');

class DashboardController {
  constructor() {
    this.getDashboardData = this.getDashboardData.bind(this);
    this.getRecentActivity = this.getRecentActivity.bind(this);
  }

  async getDashboardData(req, res) {
    try {
      const userId = req.user.id;
      const profile = await Profile.findOne({ userId });
      if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

      const paths = await LearningPath.find({ userId, status: 'active' });
      const progress = await Progress.find({ userId });
      const diagnosis = await Diagnosis.findOne({ userId }).sort({ createdAt: -1 });

      let dontLearn = [];
      let skillGraph = { nodes: [] };
      try { dontLearn = await dontLearnService.getDontLearnRecommendations(userId); } catch (e) { /* ignore if no target job yet */ }
      try { skillGraph = await skillGraphService.getSkillGraph(userId); } catch (e) { /* ignore */ }

      // Only count completed courses that are part of the active path(s)
      const activeCourseIds = new Set();
      paths.forEach(p => {
        p.courses.forEach(c => {
          if (c.courseId) activeCourseIds.add(c.courseId.toString());
        });
      });

      const totalCourses = paths.reduce((sum, p) => sum + p.courses.length, 0);
      const completedCourses = progress.filter((p) => 
        p.status === 'completed' && p.courseId && activeCourseIds.has(p.courseId.toString())
      ).length;
      const overallProgress = paths.length > 0 ? Math.round(paths.reduce((sum, p) => sum + p.progress, 0) / paths.length) : 0;

      const dashboardData = {
        profile: {
          name: req.user.name,
          goal: profile.goal,
          targetJob: profile.targetJob,
          experienceLevel: profile.experienceLevel,
          weeklyHours: profile.weeklyHours,
          streak: 12,
        },
        metrics: {
          overallProgress, completedCourses, totalCourses,
          skillsLearned: profile.currentSkills ? profile.currentSkills.length : 0,
          hoursSpent: progress.reduce((sum, p) => sum + (p.timeSpent || 0), 0),
          streak: 12,
        },
        skillRadar: {
          labels: skillGraph.nodes.map((n) => n.name),
          currentSkills: skillGraph.nodes.map((n) => n.level || 0),
          targetSkills: skillGraph.nodes.map(() => 100),
        },
        paths: paths.map((p) => ({ id: p._id, name: p.name, type: p.pathType, progress: p.progress, isActive: p.status === 'active' })),
        doctorQuick: diagnosis ? { lastDiagnosis: diagnosis.rootCause, hasActive: !diagnosis.resolved } : null,
        dontLearn: dontLearn.slice(0, 5).map((item) => ({ skill: item.skill, reason: item.reason, alternative: item.alternative })),
        recentActivity: this.getRecentActivity(progress),
        courses: await Course.find(),
      };

      res.json({ success: true, data: dashboardData });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  getRecentActivity(progress) {
    const sorted = [...progress].sort((a, b) => b.updatedAt - a.updatedAt);
    return sorted.slice(0, 5).map((p) => ({ courseId: p.courseId, status: p.status, percentage: p.completionPercentage, updatedAt: p.updatedAt }));
  }

  // API spec section 8 sub-resources — each returns a slice of the aggregated dashboard payload.
  async getProgress(req, res) {
    try {
      const userId = req.user.id;
      const paths = await LearningPath.find({ userId });
      const progress = await Progress.find({ userId });
      const overallProgress = paths.length > 0 ? Math.round(paths.reduce((sum, p) => sum + p.progress, 0) / paths.length) : 0;
      res.json({
        success: true,
        data: {
          overallProgress,
          completedCourses: progress.filter((p) => p.status === 'completed').length,
          totalCourses: paths.reduce((sum, p) => sum + p.courses.length, 0),
          hoursSpent: progress.reduce((sum, p) => sum + (p.timeSpent || 0), 0),
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async getSkillsSummary(req, res) {
    try {
      const graph = await skillGraphService.getSkillGraph(req.user.id);
      res.json({ success: true, data: { labels: graph.nodes.map((n) => n.name), currentSkills: graph.nodes.map((n) => n.level || 0), targetSkills: graph.nodes.map(() => 100) } });
    } catch (error) {
      res.status(200).json({ success: true, data: { labels: [], currentSkills: [], targetSkills: [] } });
    }
  }

  async getDoctorSummary(req, res) {
    try {
      const diagnoses = await Diagnosis.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(5);
      res.json({ success: true, data: diagnoses });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async getPathsSummary(req, res) {
    try {
      const paths = await LearningPath.find({ userId: req.user.id });
      res.json({ success: true, data: paths.map((p) => ({ id: p._id, name: p.name, type: p.pathType, progress: p.progress, status: p.status })) });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }
}

module.exports = new DashboardController();
