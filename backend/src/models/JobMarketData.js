const mongoose = require('mongoose');

const JobMarketDataSchema = new mongoose.Schema({
  jobTitle: String,
  skillsRequired: [String],
  salaryRange: { min: Number, max: Number },
  demandScore: Number,
  location: String,
  marketTrend: String,
  source: String,
  lastUpdated: { type: Date, default: Date.now },
});

module.exports = mongoose.model('JobMarketData', JobMarketDataSchema);
