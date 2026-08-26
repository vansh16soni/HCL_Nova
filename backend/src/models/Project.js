const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  title: String,
  description: String,
  difficulty: String,
  prerequisites: [String],
  estimatedHours: Number,
  skillsPracticed: [String],
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
