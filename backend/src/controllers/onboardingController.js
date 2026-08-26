const Profile = require('../models/Profile');
const backwardLearningService = require('../services/backwardLearningService');
const LearningPath = require('../models/LearningPath');
const aiService = require('../services/aiService');

// Implements the conversational onboarding flow from API spec section 3
// (FR-006 Conversational Goal Setup): goal -> clarify -> profile -> complete.
class OnboardingController {
  async submitGoal(req, res) {
    try {
      const { goal } = req.body;
      if (!goal) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'goal is required' } });

      const extracted = await aiService.extractGoal(goal);

      const profile = await Profile.findOneAndUpdate(
        { userId: req.user.id },
        { 
          goal,
          targetJob: extracted.targetJob,
          experienceLevel: extracted.background,
          updatedAt: new Date() 
        },
        { new: true, upsert: true }
      );

      const clarifyingQuestions = await aiService.generateQuestions(goal, extracted.targetJob);

      res.status(201).json({ success: true, message: 'Goal captured and analyzed', data: { profile, clarifyingQuestions, extracted } });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async submitClarifyAnswers(req, res) {
    try {
      const { weeklyHours, experienceLevel, learningStyle, currentSkills, targetJob } = req.body;
      const update = { updatedAt: new Date() };
      if (weeklyHours !== undefined) update.weeklyHours = weeklyHours;
      if (experienceLevel) update.experienceLevel = experienceLevel;
      if (learningStyle) update.learningStyle = learningStyle;
      if (targetJob) update.targetJob = targetJob;
      if (currentSkills) update.currentSkills = currentSkills;

      const profile = await Profile.findOneAndUpdate({ userId: req.user.id }, update, { new: true, upsert: true });
      res.json({ success: true, message: 'Answers saved', data: profile });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  async submitProfile(req, res) {
    try {
      const profile = await Profile.findOneAndUpdate(
        { userId: req.user.id },
        { ...req.body, updatedAt: new Date() },
        { new: true, upsert: true }
      );
      res.json({ success: true, message: 'Profile updated', data: profile });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }

  // FR-001: onboarding completion triggers first path generation
  async complete(req, res) {
    try {
      const profile = await Profile.findOneAndUpdate(
        { userId: req.user.id },
        { ...req.body, onboardingComplete: true, updatedAt: new Date() },
        { new: true, upsert: true }
      );

      let path = null;
      if (profile.targetJob) {
        const style = profile.learningStyle || 'theory-first';
        const details = await backwardLearningService.generateBackwardPath(
          req.user.id,
          profile.targetJob,
          (profile.currentSkills || []).map((s) => s.name || s),
          style,
          profile.goal
        );
        // Deactivate existing active paths for this user
        await LearningPath.updateMany({ userId: req.user.id, status: 'active' }, { status: 'paused' });

        path = new LearningPath({
          userId: req.user.id,
          name: `Path to ${profile.targetJob}`,
          description: `Personalized learning path to become a ${profile.targetJob}`,
          pathType: style,
          targetJob: profile.targetJob,
          courses: details.courses.map((c, i) => ({ courseId: c._id || c.id || `course-${i}`, order: c.order ?? i })),
          milestones: details.milestones,
          estimatedTotalHours: details.estimatedTotalHours,
          status: 'active',
        });
        await path.save();
      }

      res.json({ success: true, message: 'Onboarding complete', data: { profile, path } });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } });
    }
  }
}

module.exports = new OnboardingController();
