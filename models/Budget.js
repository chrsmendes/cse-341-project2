const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  limit: { type: Number, required: true },
  period: { type: String, enum: ['weekly', 'monthly', 'annual'], required: true },
  category: { type: String, required: true, trim: true },
  startDate: { type: Date, default: Date.now },
  currency: { type: String, default: 'USD', uppercase: true, trim: true },
  notes: { type: String, trim: true, maxlength: 500 },
  alertsEnabled: { type: Boolean, default: false },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Budget', budgetSchema);
