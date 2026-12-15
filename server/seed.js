require('dotenv').config();
const mongoose = require('mongoose');
const Tx = require('./Tx');
const rows = [
  ['income', 85000, 'Salary', 'Monthly salary', 1], ['income', 12000, 'Freelance', 'Logo project', 8],
  ['expense', 14000, 'Bills', 'Rent share', 2], ['expense', 3200, 'Food', 'Groceries', 3],
  ['expense', 1800, 'Food', 'Restaurant', 6], ['expense', 2400, 'Food', 'Swiggy orders', 9],
  ['expense', 1500, 'Transport', 'Fuel', 5], ['expense', 4200, 'Shopping', 'Shoes', 10],
  ['expense', 900, 'Entertainment', 'Movies', 12], ['expense', 1200, 'Health', 'Pharmacy', 7]
];
(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/finance-tracker');
  const d = new Date(), ym = d.toISOString().slice(0, 7);
  await Tx.insertMany(rows.map(([type, amount, category, note, day]) =>
    ({ type, amount, category, note, date: new Date(`${ym}-${String(Math.min(day, d.getUTCDate())).padStart(2, '0')}T00:00:00Z`) })));
  console.log('Demo data added'); process.exit();
})();
