const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  goal: { type: String, default: '' },
  experienceLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  weeklyHours: { type: Number, min: 1, max: 168, default: 10 },
  learningStyle: { type: String, enum: ['visual', 'reading', 'hands-on', 'auditory', 'theory-first', 'project-based', 'career-focused'], default: 'visual' },
  interests: [{ type: String }],
  currentSkills: [{ name: String, level: { type: Number, min: 0, max: 100, default: 0 } }],
  targetSkills: [{ name: String, level: { type: Number, min: 0, max: 100, default: 100 } }],
  targetJob: { type: String, default: '' },
  timeAvailability: { type: Number, default: 10 },
  completedCourses: [{
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    completedDate: Date,
    score: Number,
  }],
  progress: { type: Number, min: 0, max: 100, default: 0 },
  onboardingComplete: { type: Boolean, default: false },
  dontLearnExclusions: [{
    skill: String,
    reason: String,
    alternative: String,
    priority: { type: Number, default: 50 }
  }],
}, { timestamps: true });

module.exports = mongoose.model('Profile', ProfileSchema);
