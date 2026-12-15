import { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';
import { useStore } from './store';
import { analyze, fmt, CATS, monthKey, monthLabel } from './insights';

const COLORS = ['#0a84ff', '#30d158', '#ff9f0a', '#ff453a', '#bf5af2', '#64d2ff', '#ffd60a'];
const NOW = new Date().toISOString().slice(0, 7);
const TABS = ['Overview', 'Transactions', 'Report'];
const tip = { contentStyle: { borderRadius: 14, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,.15)' }, formatter: v => fmt(v) };

export default function App() {
  const { txs, add, remove, online, pending } = useStore();
  const [tab, setTab] = useState('Overview');
  const [month, setMonth] = useState(NOW);
  const [open, setOpen] = useState(false);
  const months = useMemo(() => [...new Set([NOW, ...txs.map(t => monthKey(t.date))])].sort().reverse(), [txs]);
  const a = useMemo(() => analyze(txs, month), [txs, month]);

  return (
    <>
      <nav className="nav">
        <b>Finance</b>
        <div className="seg">{TABS.map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        <span className={'status' + (online ? '' : ' off')}><i />{online ? 'Synced' : 'Offline'}{pending ? ` · ${pending} waiting` : ''}</span>
      </nav>
      <main>
        <header className="hero">
          <div><h1>{monthLabel(month)}</h1><p>Your money, understood.</p></div>
          <div className="row">
            <select value={month} onChange={e => setMonth(e.target.value)}>{months.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
            <button className="btn" onClick={() => setOpen(true)}>Add</button>
          </div>
        </header>
        <div key={tab + month} className="page">
          {tab === 'Overview' && <Overview a={a} />}
          {tab === 'Transactions' && <List list={a.cur} remove={remove} />}
          {tab === 'Report' && <Report a={a} month={month} />}
        </div>
      </main>
      {open && <Sheet close={() => setOpen(false)} add={add} />}
    </>
  );
}

const Stat = ({ label, value, color }) => <div className="card stat"><span>{label}</span><b style={{ color }}>{value}</b></div>;

function Insights({ items }) {
  const [h, ...rest] = items;
  return (
    <>
      <div className="card ai"><small>{h.icon} Insight</small><h2>{h.title}</h2><p>{h.text}</p></div>
      <div className="grid g2">{rest.map((i, k) => <div className="card tile" key={k}><span className="ic">{i.icon}</span><div><b>{i.title}</b><p>{i.text}</p></div></div>)}</div>
    </>
  );
}

function Overview({ a }) {
  return (
    <>
      <div className="grid g4">
        <Stat label="Income" value={fmt(a.inc)} color="var(--green)" />
        <Stat label="Expenses" value={fmt(a.expT)} color="var(--red)" />
        <Stat label="Balance" value={fmt(a.bal)} />
        <Stat label="Saved" value={a.rate === null ? '–' : a.rate + '%'} />
      </div>
      <Insights items={a.insights} />
      <div className="grid g2">
        <div className="card"><h3>Where it goes</h3>
          {a.list.length ? <div className="donut">
            <ResponsiveContainer width="50%" height={200}><PieChart><Pie data={a.list} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3} cornerRadius={6} stroke="none">{a.list.map((_, i) => <Cell key={i} fill={COLORS[i % 7]} />)}</Pie><Tooltip {...tip} /></PieChart></ResponsiveContainer>
            <ul>{a.list.map((c, i) => <li key={c.name}><i style={{ background: COLORS[i % 7] }} />{c.name}<b>{fmt(c.value)}</b></li>)}</ul>
          </div> : <p className="muted">No expenses yet.</p>}
        </div>
        <div className="card"><h3>Daily spending</h3>
          <ResponsiveContainer width="100%" height={200}><AreaChart data={a.daily}><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a84ff" stopOpacity=".35" /><stop offset="100%" stopColor="#0a84ff" stopOpacity="0" /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="d" tickLine={false} axisLine={false} fontSize={11} /><YAxis hide /><Tooltip {...tip} labelFormatter={d => 'Day ' + d} /><Area dataKey="v" stroke="#0a84ff" strokeWidth={2.5} fill="url(#g)" name="Spent" /></AreaChart></ResponsiveContainer>
        </div>
      </div>
      <div className="card"><h3>Last 6 months</h3>
        <ResponsiveContainer width="100%" height={220}><BarChart data={a.trend} barGap={4}><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={12} /><YAxis hide /><Tooltip {...tip} cursor={{ fill: 'transparent' }} /><Bar dataKey="Income" fill="#30d158" radius={[8, 8, 0, 0]} /><Bar dataKey="Expense" fill="#ff453a" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer>
      </div>
    </>
  );
}

function List({ list, remove }) {
  if (!list.length) return <div className="card"><p className="muted">No transactions this month. Tap Add to record one.</p></div>;
  return (
    <div className="card list">
      {list.map(t => (
        <div className="item" key={t._id}>
          <div><b>{t.category}</b><span>{t.note || new Date(t.date).toISOString().slice(0, 10)}</span></div>
          <div className="right"><b style={{ color: t.type === 'income' ? 'var(--green)' : 'var(--text)' }}>{t.type === 'income' ? '+' : '−'}{fmt(t.amount)}</b>
            <button className="x" aria-label="Delete" onClick={() => remove(t._id)}>✕</button></div>
        </div>
      ))}
    </div>
  );
}

function Report({ a, month }) {
  const verdict = a.rate === null ? 'No income was recorded.' : a.bal >= 0 ? `You saved ${fmt(a.bal)} (${a.rate}% of income).` : `You overspent by ${fmt(-a.bal)}.`;
  return (
    <div className="report">
      <div className="card"><h2>{monthLabel(month)} report</h2>
        <p className="lead">You earned {fmt(a.inc)} and spent {fmt(a.expT)}. {verdict}</p>
        <button className="btn ghost no-print" onClick={() => window.print()}>Save as PDF</button></div>
      <div className="card"><h3>Spending by category</h3>
        {a.list.map((c, i) => <div className="bar" key={c.name}><div><span>{c.name}</span><b>{fmt(c.value)} · {Math.round(c.value / a.expT * 100)}%</b></div><div className="track"><div style={{ width: c.value / a.expT * 100 + '%', background: COLORS[i % 7] }} /></div></div>)}
        {!a.list.length && <p className="muted">No expenses recorded.</p>}</div>
      <Insights items={a.insights} />
    </div>
  );
}

function Sheet({ close, add }) {
  const [f, setF] = useState({ type: 'expense', amount: '', category: 'Food', note: '', date: new Date().toISOString().slice(0, 10) });
  const set = (k, v) => setF(p => ({ ...p, [k]: v, ...(k === 'type' ? { category: CATS[v][0] } : {}) }));
  const submit = () => { if (+f.amount > 0) { add({ ...f, amount: +f.amount }); close(); } };
  return (
    <div className="scrim" onClick={close}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <h2>New transaction</h2>
        <div className="seg full">{['expense', 'income'].map(t => <button key={t} className={f.type === t ? 'on' : ''} onClick={() => set('type', t)}>{t === 'expense' ? 'Expense' : 'Income'}</button>)}</div>
        <input autoFocus className="big" type="number" inputMode="decimal" placeholder="₹ 0" value={f.amount} onChange={e => set('amount', e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
        <select value={f.category} onChange={e => set('category', e.target.value)}>{CATS[f.type].map(c => <option key={c}>{c}</option>)}</select>
        <input placeholder="Note (optional)" value={f.note} onChange={e => set('note', e.target.value)} />
        <input type="date" value={f.date} onChange={e => set('date', e.target.value)} />
        <button className="btn wide" onClick={submit}>Save</button>
      </div>
    </div>
  );
}
