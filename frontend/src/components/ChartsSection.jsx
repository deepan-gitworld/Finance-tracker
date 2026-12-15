import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { CATEGORY_COLORS, formatCurrency } from '../utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

export default function ChartsSection({
  monthlyTrend = [],
  dailySeries = [],
  categoryBreakdown = [],
  totalExpense = 0,
  currency = '$',
  darkMode = false,
}) {
  const [trendMode, setTrendMode] = useState('6m'); // '6m' | 'daily' | 'bar'

  const gridColor = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const tickColor = darkMode ? '#98989D' : '#86868B';

  const lineData =
    trendMode === 'daily'
      ? {
          labels: dailySeries.map((d) => `${d.day}`),
          datasets: [
            {
              label: 'Income',
              data: dailySeries.map((d) => d.income),
              borderColor: '#34C759',
              backgroundColor: 'rgba(52, 199, 89, 0.12)',
              borderWidth: 2.5,
              tension: 0.42,
              fill: true,
              pointRadius: 0,
              pointHoverRadius: 5,
            },
            {
              label: 'Expense',
              data: dailySeries.map((d) => d.expense),
              borderColor: '#FF3B30',
              backgroundColor: 'rgba(255, 59, 48, 0.10)',
              borderWidth: 2.5,
              tension: 0.42,
              fill: true,
              pointRadius: 0,
              pointHoverRadius: 5,
            },
          ],
        }
      : {
          labels: monthlyTrend.map((m) => m.label),
          datasets: [
            {
              label: 'Income',
              data: monthlyTrend.map((m) => m.income),
              borderColor: '#34C759',
              backgroundColor:
                trendMode === 'bar' ? 'rgba(52, 199, 89, 0.85)' : 'rgba(52, 199, 89, 0.14)',
              borderWidth: trendMode === 'bar' ? 0 : 2.5,
              borderRadius: 8,
              tension: 0.42,
              fill: trendMode !== 'bar',
              pointRadius: 3,
              pointHoverRadius: 6,
            },
            {
              label: 'Expense',
              data: monthlyTrend.map((m) => m.expense),
              borderColor: '#0071E3',
              backgroundColor:
                trendMode === 'bar' ? 'rgba(0, 113, 227, 0.85)' : 'rgba(0, 113, 227, 0.12)',
              borderWidth: trendMode === 'bar' ? 0 : 2.5,
              borderRadius: 8,
              tension: 0.42,
              fill: trendMode !== 'bar',
              pointRadius: 3,
              pointHoverRadius: 6,
            },
          ],
        };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
          color: tickColor,
          font: { size: 12, weight: '500' },
        },
      },
      tooltip: {
        backgroundColor: darkMode ? '#2C2C2E' : '#1D1D1F',
        titleColor: '#FFFFFF',
        bodyColor: '#F5F5F7',
        padding: 12,
        cornerRadius: 12,
        displayColors: true,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, currency)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: tickColor, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        border: { display: false },
        ticks: {
          color: tickColor,
          font: { size: 11 },
          callback: (v) => `${currency}${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`,
        },
      },
    },
  };

  const doughnutData = {
    labels: categoryBreakdown.map((c) => c.category),
    datasets: [
      {
        data: categoryBreakdown.map((c) => c.amount),
        backgroundColor: categoryBreakdown.map((c) => CATEGORY_COLORS[c.category] || '#8E8E93'),
        borderWidth: darkMode ? 2 : 3,
        borderColor: darkMode ? '#1C1C1E' : '#FFFFFF',
        hoverOffset: 6,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: darkMode ? '#2C2C2E' : '#1D1D1F',
        padding: 12,
        cornerRadius: 12,
        callbacks: {
          label: (ctx) => {
            const pct = totalExpense > 0 ? ((ctx.parsed / totalExpense) * 100).toFixed(1) : 0;
            return ` ${ctx.label}: ${formatCurrency(ctx.parsed, currency)} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Cash Flow Chart */}
      <div className="lg:col-span-7 apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[#1D1D1F] dark:text-white">
              Cash Flow
            </h3>
            <p className="text-[13px] text-[#86868B]">
              {trendMode === 'daily' ? 'Daily income & expenses this month' : '6-month income vs expenses'}
            </p>
          </div>
          <div className="inline-flex rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] p-1">
            {[
              { id: '6m', label: '6M Line' },
              { id: 'bar', label: '6M Bar' },
              { id: 'daily', label: 'Daily' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTrendMode(tab.id)}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all duration-200 ${
                  trendMode === tab.id
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-sm'
                    : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[270px]">
          {trendMode === 'bar' ? (
            <Bar data={lineData} options={commonOptions} />
          ) : (
            <Line data={lineData} options={commonOptions} />
          )}
        </div>
      </div>

      {/* Category Doughnut */}
      <div className="lg:col-span-5 apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col">
        <div className="mb-4">
          <h3 className="text-[17px] font-semibold tracking-tight text-[#1D1D1F] dark:text-white">
            Spending by Category
          </h3>
          <p className="text-[13px] text-[#86868B]">Where your money goes</p>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[14px] text-[#86868B] py-12">
            No expenses recorded for this month yet.
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="relative h-[200px]">
              <Doughnut data={doughnutData} options={doughnutOptions} />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] uppercase tracking-wider text-[#86868B] font-medium">
                  Total
                </span>
                <span className="text-[18px] font-semibold tabular-nums text-[#1D1D1F] dark:text-white">
                  {formatCurrency(totalExpense, currency)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#8E8E93' }}
                    />
                    <span className="truncate font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-right tabular-nums shrink-0 ml-2">
                    <span className="font-semibold text-[#1D1D1F] dark:text-white">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
