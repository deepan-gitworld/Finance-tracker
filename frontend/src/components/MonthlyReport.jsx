import React from 'react';
import { Download, Printer, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  CATEGORY_COLORS,
  formatCurrency,
  formatShortDate,
  exportMonthlyCSV,
} from '../utils/formatters';

export default function MonthlyReport({
  periodLabel,
  summary = {},
  categoryBreakdown = [],
  transactions = [],
  headline,
  currency = '$',
}) {
  const {
    totalIncome = 0,
    totalExpense = 0,
    netSavings = 0,
    savingsRate = 0,
    biggestExpense,
  } = summary;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.05] dark:border-white/[0.08] print-card">
        <div>
          <span className="text-[12px] font-semibold uppercase tracking-wider text-[#0071E3]">
            Monthly Financial Report
          </span>
          <h2 className="text-[24px] font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            {periodLabel}
          </h2>
          {headline && (
            <p className="text-[13px] text-[#86868B] mt-0.5">
              AI Verdict: <span className="font-semibold text-[#FF9500]">{headline}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 no-print">
          <button
            onClick={() => exportMonthlyCSV(transactions, periodLabel)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-black/10 dark:hover:bg-white/10 text-[13px] font-semibold text-[#1D1D1F] dark:text-white transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-[13px] font-semibold text-white transition"
          >
            <Printer className="w-4 h-4" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Report Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] print-card">
          <div className="text-[12px] font-medium text-[#86868B]">Total Income</div>
          <div className="text-[24px] font-bold tabular-nums text-[#34C759] mt-1">
            {formatCurrency(totalIncome, currency)}
          </div>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] print-card">
          <div className="text-[12px] font-medium text-[#86868B]">Total Expenses</div>
          <div className="text-[24px] font-bold tabular-nums text-[#FF3B30] mt-1">
            {formatCurrency(totalExpense, currency)}
          </div>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] print-card">
          <div className="text-[12px] font-medium text-[#86868B]">Net Savings</div>
          <div
            className={`text-[24px] font-bold tabular-nums mt-1 ${
              netSavings >= 0 ? 'text-[#1D1D1F] dark:text-white' : 'text-[#FF3B30]'
            }`}
          >
            {formatCurrency(netSavings, currency)}
          </div>
        </div>
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] print-card">
          <div className="text-[12px] font-medium text-[#86868B]">Savings Rate</div>
          <div className="text-[24px] font-bold tabular-nums text-[#0071E3] mt-1">
            {savingsRate}%
          </div>
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.05] dark:border-white/[0.08] print-card">
        <h3 className="text-[17px] font-semibold text-[#1D1D1F] dark:text-white mb-4">
          Category Breakdown
        </h3>

        {categoryBreakdown.length === 0 ? (
          <p className="text-[14px] text-[#86868B] py-6">
            No expenses recorded in {periodLabel}.
          </p>
        ) : (
          <div className="space-y-4">
            {categoryBreakdown.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-[14px]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#8E8E93' }}
                    />
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">
                      {item.category}
                    </span>
                    <span className="text-[12px] text-[#86868B]">
                      ({item.count} {item.count === 1 ? 'item' : 'items'})
                    </span>
                  </div>

                  <div className="flex items-center gap-3 tabular-nums">
                    {item.changePercent !== null && (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[12px] font-medium ${
                          item.changePercent > 0 ? 'text-[#FF3B30]' : 'text-[#34C759]'
                        }`}
                      >
                        {item.changePercent > 0 ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                        {Math.abs(item.changePercent)}% vs last mo
                      </span>
                    )}
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">
                      {formatCurrency(item.amount, currency)}
                    </span>
                    <span className="w-12 text-right text-[12px] text-[#86868B]">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, item.percentage)}%`,
                      backgroundColor: CATEGORY_COLORS[item.category] || '#8E8E93',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {biggestExpense && (
          <div className="mt-6 pt-5 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="text-[#86868B]">
              Largest Single Expense:{' '}
              <strong className="text-[#1D1D1F] dark:text-white">
                {biggestExpense.description || biggestExpense.category}
              </strong>{' '}
              ({formatShortDate(biggestExpense.date)})
            </span>
            <span className="font-bold tabular-nums text-[#FF3B30]">
              {formatCurrency(biggestExpense.amount, currency)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
