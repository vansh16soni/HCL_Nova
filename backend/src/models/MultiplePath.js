const mongoose = require('mongoose');

const MultiplePathSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pathType: { type: String, enum: ['theory-first', 'project-based', 'career-focused', 'balanced'], required: true },
  pathData: {
    courses: [{ courseId: mongoose.Schema.Types.Mixed, order: Number }],
    projects: [{ projectId: mongoose.Schema.Types.Mixed, order: Number }],
    milestones: [{ label: String, description: String }],
  },
  score: { type: Number, min: 0, max: 100, default: 0 },
  estimatedDuration: { type: Number, required: true },
  skillsCovered: [{ type: String }],
  jobMatch: { type: Number, min: 0, max: 100, default: 0 },
  isActive: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('MultiplePath', MultiplePathSchema);
