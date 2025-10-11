const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  limit: { type: Number, required: true },
  period: { type: String, enum: ['weekly', 'monthly', 'annual'], required: true },
  category: { type: String, required: true },
  startDate: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.model('Budget', budgetSchema);
