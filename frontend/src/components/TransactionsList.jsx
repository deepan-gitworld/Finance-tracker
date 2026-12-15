import React, { useState } from 'react';
import { Search, Trash2, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import {
  CATEGORY_COLORS,
  formatCurrency,
  formatShortDate,
} from '../utils/formatters';

export default function TransactionsList({
  transactions = [],
  onDelete,
  currency = '$',
  compact = false,
}) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = transactions.filter((t) => {
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (t.description || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q) ||
        (t.paymentMethod || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const displayList = compact ? filtered.slice(0, 6) : filtered;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-[17px] font-semibold tracking-tight text-[#1D1D1F] dark:text-white">
            {compact ? 'Recent Activity' : 'All Transactions'}
          </h3>
          <p className="text-[13px] text-[#86868B]">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search description or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[13px] text-[#1D1D1F] dark:text-white outline-none focus:ring-2 focus:ring-[#0071E3] w-56 sm:w-64 transition"
              />
            </div>

            <div className="inline-flex rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] p-1">
              {['all', 'expense', 'income'].map((f) => (
                <button
                  key={f}
                  onClick={() => setTypeFilter(f)}
                  className={`px-3 py-1 rounded-full text-[12px] font-medium capitalize transition ${
                    typeFilter === f
                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-sm'
                      : 'text-[#86868B]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {displayList.length === 0 ? (
        <div className="text-center py-12 text-[14px] text-[#86868B]">
          No transactions match this view. Click <strong>+ Add</strong> to record one.
        </div>
      ) : (
        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          {displayList.map((tx) => {
            const isIncome = tx.type === 'income';
            const color = CATEGORY_COLORS[tx.category] || '#8E8E93';

            return (
              <div
                key={tx._id}
                className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-black/[0.015] dark:hover:bg-white/[0.02] -mx-2 px-2 rounded-2xl"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${color}1A`, color }}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#1D1D1F] dark:text-white truncate">
                      {tx.description || tx.category}
                    </div>
                    <div className="flex items-center gap-2 text-[12px] text-[#86868B]">
                      <span>{tx.category}</span>
                      <span>•</span>
                      <span>{formatShortDate(tx.date)}</span>
                      {tx.paymentMethod && (
                        <>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline">{tx.paymentMethod}</span>
                        </>
                      )}
                      {tx._offline && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500] text-[10px] font-semibold">
                          Pending Sync
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-[15px] font-semibold tabular-nums ${
                      isIncome ? 'text-[#34C759]' : 'text-[#1D1D1F] dark:text-white'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount, currency)}
                  </span>

                  <button
                    onClick={() => onDelete(tx._id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full text-[#86868B] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 transition"
                    title="Delete transaction"
                    aria-label="Delete transaction"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
