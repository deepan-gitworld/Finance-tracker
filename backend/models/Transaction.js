const mongoose = require('mongoose');

const CATEGORIES = [
  'Food',
  'Housing',
  'Transport',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Health',
  'Education',
  'Travel',
  'Salary',
  'Freelance',
  'Investments',
  'Gift',
  'Other',
];

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Transaction type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
      default: 'Other',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [160, 'Description cannot exceed 160 characters'],
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      enum: ['Card', 'Cash', 'Bank Transfer', 'UPI', 'Other'],
      default: 'Card',
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ date: -1, type: 1 });
transactionSchema.index({ category: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
module.exports.CATEGORIES = CATEGORIES;
