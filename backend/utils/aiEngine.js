/**
 * Local Offline AI Financial Insights Engine
 * -----------------------------------------
 * Zero external API calls. Zero API cost. Runs 100% locally & offline
 * using statistical aggregation, month-over-month delta analysis,
 * spending velocity, and behavioral pattern detection.
 */

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

function formatMoney(num, currency = '$') {
  return `${currency}${Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function groupByCategory(transactions, type) {
  const map = {};
  for (const t of transactions) {
    if (t.type !== type) continue;
    if (!map[t.category]) {
      map[t.category] = { category: t.category, amount: 0, count: 0 };
    }
    map[t.category].amount += t.amount;
    map[t.category].count += 1;
  }
  return map;
}

function generateInsights(currentTxns, prevTxns = [], { year, month, currency = '$' } = {}) {
  const expenses = currentTxns.filter((t) => t.type === 'expense');
  const incomes = currentTxns.filter((t) => t.type === 'income');

  const totalIncome = round2(incomes.reduce((sum, t) => sum + t.amount, 0));
  const totalExpense = round2(expenses.reduce((sum, t) => sum + t.amount, 0));
  const netSavings = round2(totalIncome - totalExpense);
  const savingsRate = totalIncome > 0 ? round2((netSavings / totalIncome) * 100) : 0;

  const prevExpenses = prevTxns.filter((t) => t.type === 'expense');
  const prevTotalExpense = round2(prevExpenses.reduce((sum, t) => sum + t.amount, 0));

  const currentCatMap = groupByCategory(currentTxns, 'expense');
  const prevCatMap = groupByCategory(prevTxns, 'expense');

  const categoryBreakdown = Object.values(currentCatMap)
    .map((item) => {
      const prevAmt = prevCatMap[item.category]?.amount || 0;
      const changePercent =
        prevAmt > 0 ? round2(((item.amount - prevAmt) / prevAmt) * 100) : null;
      const percentage = totalExpense > 0 ? round2((item.amount / totalExpense) * 100) : 0;
      return {
        category: item.category,
        amount: round2(item.amount),
        count: item.count,
        percentage,
        prevAmount: round2(prevAmt),
        changePercent,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  const topCat = categoryBreakdown[0] || null;
  const biggestExpense =
    expenses.length > 0
      ? expenses.reduce((max, t) => (t.amount > max.amount ? t : max), expenses[0])
      : null;

  // Headline AI Callout
  let headline = 'ADD TRANSACTIONS TO UNLOCK AI INSIGHTS';
  let headlineSubtitle =
    'Your local AI engine analyzes spending patterns, category dominance, and savings velocity — completely offline.';

  if (topCat && totalExpense > 0) {
    headline = `YOU SPEND MORE ON ${topCat.category.toUpperCase()}`;
    headlineSubtitle = `${topCat.category} accounts for ${topCat.percentage}% (${formatMoney(
      topCat.amount,
      currency
    )}) of your total expenses across ${topCat.count} transaction${topCat.count > 1 ? 's' : ''}.`;
  } else if (totalIncome > 0 && totalExpense === 0) {
    headline = 'ZERO EXPENSES RECORDED THIS PERIOD';
    headlineSubtitle = `You earned ${formatMoney(totalIncome, currency)} with no recorded spending yet.`;
  }

  const insights = [];

  // 1. Dominant Category Insight
  if (topCat && totalExpense > 0) {
    const isHigh = topCat.percentage >= 30;
    const catTips = {
      Food: 'Try setting a weekly dining & grocery cap or batch-prepping 3 meals a week to trim 15–20%.',
      Shopping: 'Apply a 48-hour pause rule on non-essential purchases to cut impulse spending.',
      Entertainment: 'Review recurring subscriptions and bundle services you rarely use.',
      Transport: 'Consider transit passes or combining errands to reduce fuel and ride-share costs.',
      Housing: 'Housing is your largest fixed cost; focus on optimizing variable categories around it.',
    };
    insights.push({
      id: 'top-category',
      type: isHigh ? 'warning' : 'info',
      badge: 'Dominant Category',
      title: headline,
      detail: `${topCat.category} leads all spending at ${formatMoney(
        topCat.amount,
        currency
      )} (${topCat.percentage}% of expenses). ${
        catTips[topCat.category] ||
        `Keeping ${topCat.category} under 25% of your budget will boost your monthly savings.`
      }`,
      metric: `${topCat.percentage}%`,
    });
  }

  // 2. Month-over-Month Comparison
  if (prevTotalExpense > 0 && totalExpense > 0) {
    const diff = round2(totalExpense - prevTotalExpense);
    const pct = round2((diff / prevTotalExpense) * 100);
    if (pct > 10) {
      insights.push({
        id: 'mom-spike',
        type: 'warning',
        badge: 'Spending Up',
        title: `Spending rose ${pct}% vs last month`,
        detail: `You spent ${formatMoney(diff, currency)} more than last month (${formatMoney(
          prevTotalExpense,
          currency
        )}).`,
        metric: `+${pct}%`,
      });
    } else if (pct < -5) {
      insights.push({
        id: 'mom-drop',
        type: 'positive',
        badge: 'Spending Down',
        title: `You cut spending by ${Math.abs(pct)}%`,
        detail: `You saved ${formatMoney(
          Math.abs(diff),
          currency
        )} compared to last month (${formatMoney(prevTotalExpense, currency)}). Great discipline!`,
        metric: `${pct}%`,
      });
    }
  }

  // 3. Savings Rate Insight (50/30/20 rule)
  if (totalIncome > 0) {
    if (savingsRate >= 20) {
      insights.push({
        id: 'savings-healthy',
        type: 'positive',
        badge: '50/30/20 Benchmark',
        title: `Strong ${savingsRate}% savings rate`,
        detail: `You saved ${formatMoney(
          netSavings,
          currency
        )} this period, beating the recommended 20% savings benchmark.`,
        metric: `${savingsRate}%`,
      });
    } else if (savingsRate >= 0) {
      insights.push({
        id: 'savings-low',
        type: 'tip',
        badge: 'Savings Opportunity',
        title: `Savings rate is ${savingsRate}% (target: 20%)`,
        detail: `Trimming ${formatMoney(
          Math.max(0, totalIncome * 0.2 - netSavings),
          currency
        )} in variable expenses would hit the 20% savings goal.`,
        metric: `${savingsRate}%`,
      });
    } else {
      insights.push({
        id: 'savings-deficit',
        type: 'warning',
        badge: 'Budget Deficit',
        title: `Expenses exceed income by ${formatMoney(Math.abs(netSavings), currency)}`,
        detail: `Your spending is ${Math.abs(
          savingsRate
        )}% above your income. Pause discretionary categories to rebalance.`,
        metric: `${savingsRate}%`,
      });
    }
  }

  // 4. Weekend vs Weekday Pattern
  if (expenses.length >= 4) {
    let weekendSum = 0;
    let weekdaySum = 0;
    const weekendDays = new Set();
    const weekdayDays = new Set();

    for (const t of expenses) {
      const d = new Date(t.date);
      const day = d.getDay();
      const key = d.toISOString().slice(0, 10);
      if (day === 0 || day === 6) {
        weekendSum += t.amount;
        weekendDays.add(key);
      } else {
        weekdaySum += t.amount;
        weekdayDays.add(key);
      }
    }

    const avgWeekend = weekendDays.size > 0 ? weekendSum / weekendDays.size : 0;
    const avgWeekday = weekdayDays.size > 0 ? weekdaySum / weekdayDays.size : 0;

    if (avgWeekend > 0 && avgWeekday > 0 && avgWeekend > avgWeekday * 1.35) {
      const ratio = round2(avgWeekend / avgWeekday);
      insights.push({
        id: 'weekend-pattern',
        type: 'tip',
        badge: 'Habit Detected',
        title: `Weekend spending is ${ratio}x higher`,
        detail: `You average ${formatMoney(
          avgWeekend,
          currency
        )}/day on weekends vs ${formatMoney(
          avgWeekday,
          currency
        )}/day on weekdays.`,
        metric: `${ratio}x`,
      });
    }
  }

  // 5. Frequent Small Purchases ("Latte Factor")
  const smallExpenses = expenses.filter((t) => t.amount > 0 && t.amount <= 25);
  if (smallExpenses.length >= 5) {
    const smallTotal = round2(smallExpenses.reduce((s, t) => s + t.amount, 0));
    insights.push({
      id: 'small-leaks',
      type: 'info',
      badge: 'Micro-Spending',
      title: `${smallExpenses.length} small purchases under ${currency}25`,
      detail: `Frequent small transactions added up to ${formatMoney(
        smallTotal,
        currency
      )} (${totalExpense > 0 ? round2((smallTotal / totalExpense) * 100) : 0}% of total expenses).`,
      metric: formatMoney(smallTotal, currency),
    });
  }

  // 6. End-of-month projection if current month
  const now = new Date();
  if (
    year === now.getFullYear() &&
    month === now.getMonth() + 1 &&
    totalExpense > 0
  ) {
    const dayOfMonth = Math.max(1, now.getDate());
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyBurn = totalExpense / dayOfMonth;
    const projected = round2(dailyBurn * daysInMonth);
    insights.push({
      id: 'projection',
      type: 'info',
      badge: 'Local Forecast',
      title: `Projected month-end spend: ${formatMoney(projected, currency)}`,
      detail: `Based on your current burn rate of ${formatMoney(
        dailyBurn,
        currency
      )}/day over ${dayOfMonth} days.`,
      metric: `${formatMoney(dailyBurn, currency)}/d`,
    });
  }

  // Daily series for selected month
  const dailyMap = {};
  for (const t of currentTxns) {
    const day = new Date(t.date).getDate();
    if (!dailyMap[day]) {
      dailyMap[day] = { day, income: 0, expense: 0 };
    }
    if (t.type === 'income') dailyMap[day].income += t.amount;
    else dailyMap[day].expense += t.amount;
  }

  const daysInSelectedMonth =
    year && month ? new Date(year, month, 0).getDate() : 31;
  const dailySeries = [];
  for (let d = 1; d <= daysInSelectedMonth; d++) {
    dailySeries.push({
      day: d,
      income: round2(dailyMap[d]?.income || 0),
      expense: round2(dailyMap[d]?.expense || 0),
    });
  }

  return {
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
      biggestExpense: biggestExpense
        ? {
            amount: biggestExpense.amount,
            category: biggestExpense.category,
            description: biggestExpense.description,
            date: biggestExpense.date,
          }
        : null,
    },
    categoryBreakdown,
    insights,
    dailySeries,
    engine: {
      mode: 'Local Offline AI',
      apiCost: '$0.00',
      offlineReady: true,
    },
  };
}

module.exports = { generateInsights };
