const mongoose = require('mongoose');

const MistakeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  topic: String,
  mistakeType: String,
  description: String,
  correctApproach: String,
  category: String,
  reviewed: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Mistake', MistakeSchema);
