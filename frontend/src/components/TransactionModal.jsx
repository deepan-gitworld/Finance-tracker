import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/formatters';

export default function TransactionModal({ isOpen, onClose, onSave, currency = '$' }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (type === 'expense' && !EXPENSE_CATEGORIES.includes(category)) {
      setCategory('Food');
    } else if (type === 'income' && !INCOME_CATEGORIES.includes(category)) {
      setCategory('Salary');
    }
  }, [type, category]);

  if (!isOpen) return null;

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const num = parseFloat(amount);
    if (!num || num <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    setSubmitting(true);
    try {
      await onSave({
        type,
        amount: num,
        category,
        description: description.trim() || `${category} ${type}`,
        date,
        paymentMethod,
      });
      setAmount('');
      setDescription('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save transaction.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fade-up">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.1] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="text-[17px] font-semibold text-[#1D1D1F] dark:text-white">
            New Transaction
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#86868B] hover:bg-black/5 dark:hover:bg-white/10 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Segmented Control */}
          <div className="grid grid-cols-2 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] p-1">
            {['expense', 'income'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-2 rounded-xl text-[14px] font-semibold capitalize transition-all duration-200 ${
                  type === t
                    ? t === 'expense'
                      ? 'bg-white dark:bg-[#3A3A3C] text-[#FF3B30] shadow-sm'
                      : 'bg-white dark:bg-[#3A3A3C] text-[#34C759] shadow-sm'
                    : 'text-[#86868B]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-[12px] font-medium text-[#86868B] mb-1.5">
              Amount ({currency})
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[22px] font-semibold text-[#86868B]">
                {currency}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                autoFocus
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[24px] font-bold tabular-nums text-[#1D1D1F] dark:text-white outline-none focus:ring-2 focus:ring-[#0071E3] transition"
              />
            </div>
          </div>

          {/* Category Pills */}
          <div>
            <label className="block text-[12px] font-medium text-[#86868B] mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                    category === cat
                      ? 'bg-[#0071E3] text-white shadow-sm'
                      : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[12px] font-medium text-[#86868B] mb-1.5">
              Description
            </label>
            <input
              type="text"
              maxLength={160}
              placeholder={type === 'expense' ? 'e.g., Whole Foods Groceries' : 'e.g., Monthly Salary'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[14px] text-[#1D1D1F] dark:text-white outline-none focus:ring-2 focus:ring-[#0071E3] transition"
            />
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#86868B] mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[14px] text-[#1D1D1F] dark:text-white outline-none focus:ring-2 focus:ring-[#0071E3]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#86868B] mb-1.5">
                Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[14px] text-[#1D1D1F] dark:text-white outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="text-[13px] text-[#FF3B30] font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-2xl bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white font-semibold text-[15px] shadow-sm transition-all disabled:opacity-60"
          >
            {submitting ? 'Saving...' : `Add ${type === 'expense' ? 'Expense' : 'Income'}`}
          </button>
        </form>
      </div>
    </div>
  );
}
