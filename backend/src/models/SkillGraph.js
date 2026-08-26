const mongoose = require('mongoose');

const SkillNodeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String },
  demandScore: { type: Number, min: 0, max: 100, default: 50 },
  growthRate: { type: Number, default: 0 },
  prerequisites: [{ type: String }],
  dependencies: [{ type: String }],
  alternatives: [{ type: String }],
  learningResources: [{ title: String, type: { type: String }, url: String }],
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

module.exports = mongoose.model('SkillNode', SkillNodeSchema);
