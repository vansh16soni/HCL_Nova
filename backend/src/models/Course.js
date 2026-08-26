const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  shortDescription: { type: String },
  topics: [{ type: String }],
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  estimatedHours: { type: Number, required: true, min: 1 },
  skillsGained: [{ type: String }],
  projects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
  learningObjectives: [{ type: String }],
  provider: { type: String, default: 'LearnWise AI' },
  url: { type: String },
  thumbnail: { type: String },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  enrollmentCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);
