const mongoose = require('mongoose');
module.exports = mongoose.model('Tx', new mongoose.Schema({
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, default: 'Other' },
  note: { type: String, default: '' },
  date: { type: Date, default: Date.now }
}, { timestamps: true }));
