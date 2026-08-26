const mongoose = require('mongoose');

const LearningPathSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String },
  pathType: { type: String, enum: ['theory-first', 'project-based', 'career-focused'], default: 'theory-first' },
  targetJob: { type: String, required: true },
  courses: [{
    courseId: { type: mongoose.Schema.Types.Mixed },
    order: Number,
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  }],
  projects: [{
    projectId: { type: mongoose.Schema.Types.Mixed },
    order: Number,
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  }],
  milestones: [{
    label: String,
    achieved: { type: Boolean, default: false },
    achievedDate: Date,
    description: String,
  }],
  estimatedTotalHours: { type: Number, required: true },
  currentMilestone: { type: Number, default: 0 },
  status: { type: String, enum: ['draft', 'active', 'paused', 'completed'], default: 'draft' },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('LearningPath', LearningPathSchema);
