const mongoose = require('mongoose');

const SimulationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  scenario: { type: String, required: true },
  timeline: [{ month: Number, description: String, skillLevel: Number, milestones: [String] }],
  salaryProjection: [{ year: Number, amount: Number, marketAverage: Number }],
  jobProspects: [{ title: String, matchScore: Number, salary: String, demand: String, growthRate: Number }],
  comparisons: [{
    name: String, timeToComplete: String, skillsCount: Number,
    placementRate: Number, avgSalary: String, isRecommended: Boolean,
  }],
}, { timestamps: true });

module.exports = mongoose.model('Simulation', SimulationSchema);
