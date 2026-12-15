import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Wifi,
  WifiOff,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
} from 'lucide-react';
import ChartsSection from './components/ChartsSection';
import AiInsightsPanel from './components/AiInsightsPanel';
import TransactionsList from './components/TransactionsList';
import MonthlyReport from './components/MonthlyReport';
import TransactionModal from './components/TransactionModal';
import { formatCurrency } from './utils/formatters';
import {
  loadCachedTransactions,
  saveCachedTransactions,
  loadPendingQueue,
  savePendingQueue,
  computeLocalInsights,
} from './utils/localAiFallback';

const CURRENCIES = ['$', '₹', '€', '£'];

export default function App() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'transactions' | 'report' | 'ai'
  const [currency, setCurrency] = useState('$');
  const [darkMode, setDarkMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [report, setReport] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Flush any offline-queued transactions first if backend is reachable
      const pending = loadPendingQueue();
      if (pending.length > 0) {
        const remaining = [];
        for (const item of pending) {
          try {
            const { _id, _offline, ...payload } = item;
            const res = await fetch('/api/transactions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            if (!res.ok) remaining.push(item);
          } catch {
            remaining.push(item);
          }
        }
        savePendingQueue(remaining);
      }

      const [txRes, insRes] = await Promise.all([
        fetch(`/api/transactions?month=${month}&year=${year}`),
        fetch(
          `/api/insights?month=${month}&year=${year}&currency=${encodeURIComponent(currency)}`
        ),
      ]);

      if (!txRes.ok || !insRes.ok) throw new Error('API unavailable');

      const [txData, insData] = await Promise.all([txRes.json(), insRes.json()]);
      setTransactions(txData);
      setReport(insData);
      setBackendOnline(true);

      // Update offline cache with latest data
      const cached = loadCachedTransactions();
      const otherMonths = cached.filter((t) => {
        const d = new Date(t.date);
        return !(d.getFullYear() === year && d.getMonth() + 1 === month);
      });
      saveCachedTransactions([...txData, ...otherMonths]);
    } catch {
      // Seamless 100% Offline Fallback
      setBackendOnline(false);
      const cached = loadCachedTransactions();
      const monthTxns = cached
        .filter((t) => {
          const d = new Date(t.date);
          return d.getFullYear() === year && d.getMonth() + 1 === month;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      setTransactions(monthTxns);
      setReport(computeLocalInsights(cached, year, month, currency));
    } finally {
      setLoading(false);
    }
  }, [year, month, currency]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleSaveTransaction(payload) {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Server error');
      await fetchData();
    } catch {
      // Save offline locally and queue for MongoDB sync
      const offlineTx = {
        ...payload,
        _id: `offline_${Date.now()}`,
        _offline: true,
      };
      const cached = loadCachedTransactions();
      const updated = [offlineTx, ...cached];
      saveCachedTransactions(updated);
      savePendingQueue([...loadPendingQueue(), offlineTx]);
      setBackendOnline(false);

      const d = new Date(payload.date);
      setYear(d.getFullYear());
      setMonth(d.getMonth() + 1);
      await fetchData();
    }
  }

  async function handleDeleteTransaction(id) {
    try {
      if (!String(id).startsWith('offline_')) {
        const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
      }
      const cached = loadCachedTransactions().filter((t) => t._id !== id);
      saveCachedTransactions(cached);
      savePendingQueue(loadPendingQueue().filter((t) => t._id !== id));
      await fetchData();
    } catch {
      const cached = loadCachedTransactions().filter((t) => t._id !== id);
      saveCachedTransactions(cached);
      await fetchData();
    }
  }

  function shiftMonth(delta) {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  }

  const periodLabel = new Date(year, month - 1, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const summary = report?.summary || {
    totalIncome: 0,
    totalExpense: 0,
    netSavings: 0,
    savingsRate: 0,
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors duration-300">
      {/* Sticky Apple Glass Navigation */}
      <header className="sticky top-0 z-40 apple-glass border-b border-black/[0.06] dark:border-white/[0.08] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F] flex items-center justify-center shadow-sm">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[16px] font-bold tracking-tight leading-none">
                Clarity
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#86868B] mt-0.5">
                {backendOnline ? (
                  <>
                    <Wifi className="w-3 h-3 text-[#34C759]" />
                    <span>Local MongoDB • Offline Ready</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3 text-[#FF9500]" />
                    <span>Offline Cache Mode</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Center Tabs */}
          <nav className="hidden md:flex items-center rounded-full bg-black/[0.04] dark:bg-white/[0.08] p-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'transactions', label: 'Transactions' },
              { id: 'report', label: 'Monthly Report' },
              { id: 'ai', label: 'AI Insights' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-sm'
                    : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency"
              className="px-2.5 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] text-[13px] font-semibold outline-none cursor-pointer"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c} className="text-black">
                  {c}
                </option>
              ))}
            </select>

            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/15 transition"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.97] text-white text-[13px] font-semibold shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden flex items-center gap-1 px-4 pb-2.5 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'transactions', label: 'Transactions' },
            { id: 'report', label: 'Report' },
            { id: 'ai', label: 'AI Insights' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'bg-[#1D1D1F] dark:bg-white text-white dark:text-[#1D1D1F]'
                  : 'text-[#86868B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Month Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight">
              {activeTab === 'overview' && 'Financial Overview'}
              {activeTab === 'transactions' && 'Transactions'}
              {activeTab === 'report' && 'Monthly Report'}
              {activeTab === 'ai' && 'Local AI Insights'}
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#1C1C1E] px-2 py-1.5 border border-black/[0.05] dark:border-white/[0.08] shadow-sm">
            <button
              onClick={() => shiftMonth(-1)}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[14px] font-semibold min-w-[130px] text-center">
              {periodLabel}
            </span>
            <button
              onClick={() => shiftMonth(1)}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KPI Cards (shown on Overview) */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up">
            <div className="apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.025)]">
              <div className="flex items-center justify-between text-[#86868B] text-[13px] font-medium">
                <span>Net Balance</span>
                <PiggyBank className="w-4 h-4 text-[#0071E3]" />
              </div>
              <div className="text-[28px] font-bold tabular-nums mt-2 tracking-tight">
                {formatCurrency(summary.netSavings, currency)}
              </div>
              <div className="text-[12px] text-[#86868B] mt-1">
                {summary.savingsRate}% savings rate
              </div>
            </div>

            <div className="apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.025)]">
              <div className="flex items-center justify-between text-[#86868B] text-[13px] font-medium">
                <span>Income</span>
                <TrendingUp className="w-4 h-4 text-[#34C759]" />
              </div>
              <div className="text-[28px] font-bold tabular-nums text-[#34C759] mt-2 tracking-tight">
                {formatCurrency(summary.totalIncome, currency)}
              </div>
              <div className="text-[12px] text-[#86868B] mt-1">This month</div>
            </div>

            <div className="apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.025)]">
              <div className="flex items-center justify-between text-[#86868B] text-[13px] font-medium">
                <span>Expenses</span>
                <TrendingDown className="w-4 h-4 text-[#FF3B30]" />
              </div>
              <div className="text-[28px] font-bold tabular-nums text-[#FF3B30] mt-2 tracking-tight">
                {formatCurrency(summary.totalExpense, currency)}
              </div>
              <div className="text-[12px] text-[#86868B] mt-1">
                {summary.transactionCount || 0} transactions
              </div>
            </div>

            <div className="apple-card rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.025)]">
              <div className="flex items-center justify-between text-[#86868B] text-[13px] font-medium">
                <span>Top Category</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF9500]" />
              </div>
              <div className="text-[26px] font-bold mt-2 tracking-tight truncate">
                {summary.topCategory || '—'}
              </div>
              <div className="text-[12px] text-[#86868B] mt-1">
                {summary.topCategory
                  ? `${summary.topCategoryShare}% (${formatCurrency(
                      summary.topCategoryAmount,
                      currency
                    )})`
                  : 'No expenses yet'}
              </div>
            </div>
          </div>
        )}

        {loading && !report ? (
          <div className="py-20 text-center text-[15px] text-[#86868B]">
            Loading your financial dashboard...
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade-up">
                <AiInsightsPanel
                  headline={report?.headline}
                  headlineSubtitle={report?.headlineSubtitle}
                  insights={(report?.insights || []).slice(0, 3)}
                  engine={report?.engine}
                  compact
                />
                <ChartsSection
                  monthlyTrend={report?.monthlyTrend}
                  dailySeries={report?.dailySeries}
                  categoryBreakdown={report?.categoryBreakdown}
                  totalExpense={summary.totalExpense}
                  currency={currency}
                  darkMode={darkMode}
                />
                <TransactionsList
                  transactions={transactions}
                  onDelete={handleDeleteTransaction}
                  currency={currency}
                  compact
                />
              </div>
            )}

            {activeTab === 'transactions' && (
              <div className="animate-fade-up">
                <TransactionsList
                  transactions={transactions}
                  onDelete={handleDeleteTransaction}
                  currency={currency}
                />
              </div>
            )}

            {activeTab === 'report' && (
              <MonthlyReport
                periodLabel={report?.period?.label || periodLabel}
                summary={summary}
                categoryBreakdown={report?.categoryBreakdown}
                transactions={transactions}
                headline={report?.headline}
                currency={currency}
              />
            )}

            {activeTab === 'ai' && (
              <div className="animate-fade-up">
                <AiInsightsPanel
                  headline={report?.headline}
                  headlineSubtitle={report?.headlineSubtitle}
                  insights={report?.insights || []}
                  engine={report?.engine}
                />
              </div>
            )}
          </>
        )}
      </main>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTransaction}
        currency={currency}
      />
    </div>
  );
}
