const Profile = require('../models/Profile');
const aiService = require('../services/aiService');

class ProfileController {
  async getProfile(req, res) {
    try {
      const profile = await Profile.findOne({ userId: req.user.id });
      if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
      res.json({ success: true, data: profile });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateProfile(req, res) {
    try {
      if (req.body.name) {
        const User = require('../models/User');
        await User.findByIdAndUpdate(req.user.id, { name: req.body.name });
      }
      const profile = await Profile.findOneAndUpdate(
        { userId: req.user.id },
        { ...req.body, updatedAt: new Date() },
        { new: true, upsert: true }
      );
      res.json({ success: true, message: 'Profile updated', data: profile });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async completeOnboarding(req, res) {
    try {
      const profile = await Profile.findOneAndUpdate(
        { userId: req.user.id },
        { ...req.body, onboardingComplete: true, updatedAt: new Date() },
        { new: true, upsert: true }
      );
      res.json({ success: true, message: 'Onboarding complete', data: profile });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // NFR-012 GDPR Compliance: data deletion capability
  async deleteAccount(req, res) {
    try {
      const User = require('../models/User');
      const LearningPath = require('../models/LearningPath');
      const Progress = require('../models/Progress');
      const Diagnosis = require('../models/Diagnosis');

      const userId = req.user.id;
      await Profile.deleteOne({ userId });
      await LearningPath.deleteMany({ userId });
      await Progress.deleteMany({ userId });
      await Diagnosis.deleteMany({ userId });
      await User.findByIdAndDelete(userId);

      res.json({ success: true, message: 'Account and profile data deleted' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAssessment(req, res) {
    try {
      const profile = await Profile.findOne({ userId: req.user.id });
      if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
      
      const targetJob = profile.targetJob || 'Web Developer';
      const level = profile.experienceLevel || 'beginner';
      
      const quiz = await aiService.generateQuiz(targetJob, level);
      res.json({ success: true, data: { targetJob, level, quiz } });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async submitAssessment(req, res) {
    try {
      const { answers } = req.body;
      const profile = await Profile.findOne({ userId: req.user.id });
      if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
      
      const targetJob = profile.targetJob || 'Web Developer';
      const level = profile.experienceLevel || 'beginner';
      const quiz = await aiService.generateQuiz(targetJob, level);
      
      let correctCount = 0;
      const graded = quiz.map((q, idx) => {
        const isCorrect = answers && answers[idx] === q.correctIndex;
        if (isCorrect) correctCount++;
        return {
          question: q.question,
          userAnswer: answers ? answers[idx] : null,
          correctAnswer: q.correctIndex,
          isCorrect,
          explanation: q.explanation
        };
      });
      
      const jobSkillsMap = {
        'Data Scientist': ['Python', 'SQL', 'Statistics'],
        'Web Developer': ['HTML', 'CSS', 'JavaScript'],
        'DevOps Engineer': ['Linux', 'Docker', 'AWS']
      };
      
      const skillsToAssign = jobSkillsMap[targetJob] || ['Python', 'Problem Solving'];
      const scorePercentage = (correctCount / quiz.length) * 100;
      const skillLevel = Math.max(10, Math.min(100, Math.round(scorePercentage)));
      
      const updatedSkills = skillsToAssign.map(skillName => ({
        name: skillName,
        level: skillLevel,
        status: 'learned'
      }));
      
      profile.currentSkills = updatedSkills;
      profile.updatedAt = new Date();
      await profile.save();
      
      res.json({
        success: true,
        data: {
          score: correctCount,
          total: quiz.length,
          percentage: scorePercentage,
          graded,
          currentSkills: profile.currentSkills
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ProfileController();
