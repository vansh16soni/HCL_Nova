const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetType: String,
  targetId: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
}, { timestamps: true });

module.exports = mongoose.model('Feedback', FeedbackSchema);
