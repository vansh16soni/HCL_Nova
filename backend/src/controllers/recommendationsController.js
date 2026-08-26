const Course = require('../models/Course');
const Project = require('../models/Project');
const Feedback = require('../models/Feedback');
const Profile = require('../models/Profile');

// API spec section 5: /recommendations/*
class RecommendationsController {
  async getCourses(req, res) {
    try {
      const profile = await Profile.findOne({ userId: req.user.id });
      const query = profile && profile.targetJob ? {} : {};
      const courses = await Course.find(query).limit(20);
      res.json({ success: true, data: courses });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async getProjects(req, res) {
    try {
      const projects = await Project.find().limit(20);
      res.json({ success: true, data: projects });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async getResources(req, res) {
    try {
      res.json({
        success: true,
        data: [
          { title: 'Interactive Problem Solving Platform', type: 'tool', url: '#' },
          { title: 'Peer Learning Community', type: 'community', url: '#' },
          { title: 'AI Tutor Assistance', type: 'tutor', url: '#' },
        ],
      });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async submitFeedback(req, res) {
    try {
      const { targetType, targetId, rating, comment } = req.body;
      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'rating must be 1-5' } });
      }
      const feedback = new Feedback({ userId: req.user.id, targetType, targetId, rating, comment });
      await feedback.save();
      res.status(201).json({ success: true, data: feedback });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }
}

module.exports = new RecommendationsController();
