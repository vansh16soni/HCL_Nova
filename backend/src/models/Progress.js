const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pathId: { type: mongoose.Schema.Types.ObjectId, ref: 'LearningPath', required: true },
  courseId: { type: mongoose.Schema.Types.Mixed },
  moduleId: { type: String },
  status: { type: String, enum: ['not-started', 'in-progress', 'completed'], default: 'not-started' },
  completionPercentage: { type: Number, min: 0, max: 100, default: 0 },
  timeSpent: { type: Number, default: 0 },
  assessmentScore: { type: Number, min: 0, max: 100 },
  startedAt: { type: Date },
  completedAt: { type: Date },
  lastAccessed: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Progress', ProgressSchema);
