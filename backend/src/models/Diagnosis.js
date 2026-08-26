const mongoose = require('mongoose');

const DiagnosisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problemDescription: { type: String, required: true },
  rootCause: { type: String, required: true },
  symptoms: [{ type: String }],
  fixPlan: [{ step: String, completed: { type: Boolean, default: false } }],
  recommendations: [{ title: String, type: { type: String }, url: String, description: String }],
  effectivenessScore: { type: Number, min: 0, max: 100 },
  resolved: { type: Boolean, default: false },
  resolvedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Diagnosis', DiagnosisSchema);
