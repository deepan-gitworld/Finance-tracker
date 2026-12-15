const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { generateInsights } = require('../utils/aiEngine');

// GET /api/insights?month=12&year=2026&currency=$
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const currency = req.query.currency || '$';

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const prevMonthDate = new Date(year, month - 2, 1);
    const prevStart = new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), 1);
    const prevEnd = new Date(
      prevMonthDate.getFullYear(),
      prevMonthDate.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    );

    const [currentTxns, prevTxns, sixMonthTxns] = await Promise.all([
      Transaction.find({ date: { $gte: start, $lte: end } }).sort({ date: -1 }),
      Transaction.find({ date: { $gte: prevStart, $lte: prevEnd } }),
      Transaction.find({
        date: {
          $gte: new Date(year, month - 6, 1),
          $lte: end,
        },
      }),
    ]);

    const report = generateInsights(currentTxns, prevTxns, { year, month, currency });

    // Build 6-month trend for Bar/Line charts
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, month - 1 - i, 1);
      const mYear = d.getFullYear();
      const mIdx = d.getMonth();
      const label = d.toLocaleString('en-US', { month: 'short' });
      let income = 0;
      let expense = 0;
      for (const t of sixMonthTxns) {
        const td = new Date(t.date);
        if (td.getFullYear() === mYear && td.getMonth() === mIdx) {
          if (t.type === 'income') income += t.amount;
          else expense += t.amount;
        }
      }
      monthlyTrend.push({
        label,
        year: mYear,
        month: mIdx + 1,
        income: Math.round(income * 100) / 100,
        expense: Math.round(expense * 100) / 100,
      });
    }

    res.json({
      period: {
        year,
        month,
        label: start.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      },
      ...report,
      monthlyTrend,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
