// The "AI": a local rule-based analysis engine. No API, no cost, works offline.
export const CATS = {
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'],
  income: ['Salary', 'Freelance', 'Investments', 'Other']
};
export const fmt = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
export const monthKey = d => new Date(d).toISOString().slice(0, 7);
export const monthLabel = (m, short) => new Date(m + '-01T00:00:00Z').toLocaleString('en-US', { month: short ? 'short' : 'long', year: short ? undefined : 'numeric', timeZone: 'UTC' });

const sum = l => l.reduce((a, t) => a + t.amount, 0);
const by = l => { const o = {}; l.forEach(t => (o[t.category] = (o[t.category] || 0) + t.amount)); return o; };

export function analyze(txs, m) {
  const [y, mo] = m.split('-').map(Number);
  const key = i => new Date(Date.UTC(y, mo - 1 - i, 1)).toISOString().slice(0, 7);
  const inMonth = k => txs.filter(t => monthKey(t.date) === k);
  const cur = inMonth(m).sort((a, b) => new Date(b.date) - new Date(a.date));
  const prev = inMonth(key(1));
  const ex = cur.filter(t => t.type === 'expense');
  const inc = sum(cur.filter(t => t.type === 'income')), expT = sum(ex), bal = inc - expT;
  const rate = inc > 0 ? Math.round((bal / inc) * 100) : null;
  const cats = by(ex), pc = by(prev.filter(t => t.type === 'expense'));
  const list = Object.entries(cats).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  const days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const daily = Array.from({ length: days }, (_, i) => ({ d: i + 1, v: 0 }));
  ex.forEach(t => { daily[new Date(t.date).getUTCDate() - 1].v += t.amount; });
  const trend = [5, 4, 3, 2, 1, 0].map(i => {
    const l = inMonth(key(i));
    return { m: monthLabel(key(i), true), Income: sum(l.filter(t => t.type === 'income')), Expense: sum(l.filter(t => t.type === 'expense')) };
  });

  const I = [];
  if (!cur.length) I.push({ icon: '✨', title: 'Nothing here yet', text: 'Add an income or expense to unlock your insights.' });
  else {
    if (list[0]) {
      const p = Math.round((list[0].value / expT) * 100);
      I.push({ icon: '🏆', title: `You spend more on ${list[0].name}`, text: `${list[0].name} makes up ${p}% of your expenses (${fmt(list[0].value)}).` });
    }
    list.forEach(c => {
      const p = pc[c.name]; if (!p) return;
      const ch = Math.round((c.value / p - 1) * 100);
      if (ch >= 20) I.push({ icon: '📈', title: `${c.name} is up ${ch}%`, text: `${fmt(p)} last month, ${fmt(c.value)} now. Worth a look.` });
      else if (ch <= -20) I.push({ icon: '📉', title: `${c.name} is down ${-ch}%`, text: `Nice. You spent ${fmt(p - c.value)} less than last month.` });
    });
    if (rate !== null) {
      if (rate >= 20) I.push({ icon: '✅', title: `You saved ${rate}% of your income`, text: 'That is a healthy savings rate. Keep it up.' });
      else if (rate >= 0) I.push({ icon: '⚠️', title: `Only ${rate}% saved`, text: `Aim for 20%. Trimming ${list[0]?.name || 'spending'} is the quickest win.` });
      else I.push({ icon: '🚨', title: 'You spent more than you earned', text: `You are ${fmt(-bal)} over your income this month.` });
    } else if (expT) I.push({ icon: 'ℹ️', title: 'No income recorded', text: 'Add your income to see your savings rate.' });
    const elapsed = m === new Date().toISOString().slice(0, 7) ? new Date().getDate() : days;
    const avg = expT / elapsed;
    I.push({ icon: '📅', title: `${fmt(avg)} per day`, text: elapsed < days ? `At this pace you will spend about ${fmt(avg * days)} this month.` : 'Your average daily spending this month.' });
    const big = [...ex].sort((a, b) => b.amount - a.amount)[0];
    if (big) I.push({ icon: '💸', title: `Biggest expense: ${fmt(big.amount)}`, text: `${big.category}${big.note ? ' · ' + big.note : ''}` });
  }
  return { cur, inc, expT, bal, rate, list, daily, trend, insights: I };
}
