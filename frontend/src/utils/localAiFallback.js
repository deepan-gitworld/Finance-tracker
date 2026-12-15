/**
 * Client-side Offline AI & Storage Engine
 * Ensures 100% offline functionality even if backend/MongoDB is temporarily unreachable.
 */

const CACHE_KEY = 'clarity_finance_txns_v1';
const PENDING_KEY = 'clarity_finance_pending_v1';

export function loadCachedTransactions() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCachedTransactions(txns) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(txns));
  } catch {
    // ignore storage quota errors
  }
}

export function loadPendingQueue() {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function savePendingQueue(queue) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(queue));
  } catch {
    // ignore
  }
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function computeLocalInsights(allTxns, year, month, currency = '$') {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);

  const prevDate = new Date(year, month - 2, 1);
  const prevStart = new Date(prevDate.getFullYear(), prevDate.getMonth(), 1);
  const prevEnd = new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 0, 23, 59, 59, 999);

  const currentTxns = allTxns.filter((t) => {
    const d = new Date(t.date);
    return d >= start && d <= end;
  });

  const prevTxns = allTxns.filter((t) => {
    const d = new Date(t.date);
    return d >= prevStart && d <= prevEnd;
  });

  const expenses = currentTxns.filter((t) => t.type === 'expense');
  const incomes = currentTxns.filter((t) => t.type === 'income');

  const totalIncome = round2(incomes.reduce((s, t) => s + Number(t.amount), 0));
  const totalExpense = round2(expenses.reduce((s, t) => s + Number(t.amount), 0));
  const netSavings = round2(totalIncome - totalExpense);
  const savingsRate = totalIncome > 0 ? round2((netSavings / totalIncome) * 100) : 0;

  const catMap = {};
  for (const t of expenses) {
    if (!catMap[t.category]) catMap[t.category] = { category: t.category, amount: 0, count: 0 };
    catMap[t.category].amount += Number(t.amount);
    catMap[t.category].count += 1;
  }

  const prevCatMap = {};
  for (const t of prevTxns.filter((x) => x.type === 'expense')) {
    prevCatMap[t.category] = (prevCatMap[t.category] || 0) + Number(t.amount);
  }

  const categoryBreakdown = Object.values(catMap)
    .map((c) => {
      const prevAmt = prevCatMap[c.category] || 0;
      const changePercent = prevAmt > 0 ? round2(((c.amount - prevAmt) / prevAmt) * 100) : null;
      return {
        category: c.category,
        amount: round2(c.amount),
        count: c.count,
        percentage: totalExpense > 0 ? round2((c.amount / totalExpense) * 100) : 0,
        prevAmount: round2(prevAmt),
        changePercent,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  const topCat = categoryBreakdown[0] || null;
  const biggestExpense =
    expenses.length > 0
      ? expenses.reduce((m, t) => (Number(t.amount) > Number(m.amount) ? t : m), expenses[0])
      : null;

  let headline = 'ADD TRANSACTIONS TO UNLOCK AI INSIGHTS';
  let headlineSubtitle =
    'Your local AI engine analyzes spending patterns, category dominance, and savings velocity — completely offline.';

  if (topCat && totalExpense > 0) {
    headline = `YOU SPEND MORE ON ${topCat.category.toUpperCase()}`;
    headlineSubtitle = `${topCat.category} accounts for ${topCat.percentage}% (${currency}${topCat.amount.toFixed(
      2
    )}) of your total expenses across ${topCat.count} transaction${topCat.count > 1 ? 's' : ''}.`;
  }

  const insights = [];
  if (topCat && totalExpense > 0) {
    insights.push({
      id: 'top-category',
      type: topCat.percentage >= 30 ? 'warning' : 'info',
      badge: 'Dominant Category',
      title: headline,
      detail: `${topCat.category} leads all spending at ${currency}${topCat.amount.toFixed(
        2
      )} (${topCat.percentage}% of expenses).`,
      metric: `${topCat.percentage}%`,
    });
  }

  if (totalIncome > 0) {
    insights.push({
      id: 'savings',
      type: savingsRate >= 20 ? 'positive' : savingsRate >= 0 ? 'tip' : 'warning',
      badge: 'Savings Rate',
      title: `Savings rate is ${savingsRate}%`,
      detail:
        savingsRate >= 20
          ? `Great job saving ${currency}${netSavings.toFixed(2)} this month.`
          : `Aiming for 20% savings helps build long-term resilience.`,
      metric: `${savingsRate}%`,
    });
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  const dailyMap = {};
  for (const t of currentTxns) {
    const day = new Date(t.date).getDate();
    if (!dailyMap[day]) dailyMap[day] = { day, income: 0, expense: 0 };
    if (t.type === 'income') dailyMap[day].income += Number(t.amount);
    else dailyMap[day].expense += Number(t.amount);
  }
  const dailySeries = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    income: round2(dailyMap[i + 1]?.income || 0),
    expense: round2(dailyMap[i + 1]?.expense || 0),
  }));

  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    const mYear = d.getFullYear();
    const mIdx = d.getMonth();
    let income = 0;
    let expense = 0;
    for (const t of allTxns) {
      const td = new Date(t.date);
      if (td.getFullYear() === mYear && td.getMonth() === mIdx) {
        if (t.type === 'income') income += Number(t.amount);
        else expense += Number(t.amount);
      }
    }
    monthlyTrend.push({
      label: d.toLocaleString('en-US', { month: 'short' }),
      year: mYear,
      month: mIdx + 1,
      income: round2(income),
      expense: round2(expense),
    });
  }

  return {
    period: {
      year,
      month,
      label: start.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    },
    headline,
    headlineSubtitle,
    summary: {
      totalIncome,
      totalExpense,
      netSavings,
      savingsRate,
      transactionCount: currentTxns.length,
      topCategory: topCat?.category || null,
      topCategoryAmount: topCat?.amount || 0,
      topCategoryShare: topCat?.percentage || 0,
      biggestExpense,
    },
    categoryBreakdown,
    insights,
    dailySeries,
    monthlyTrend,
    engine: {
      mode: 'Offline Browser Cache',
      apiCost: '$0.00',
      offlineReady: true,
    },
  };
}
