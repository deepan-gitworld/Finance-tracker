require('dotenv').config();
const connectDB = require('./config/db');
const Transaction = require('./models/Transaction');

function daysAgo(n) {
  const d = new Date();
  d.setDate(Math.max(1, d.getDate() - n));
  return d;
}

function prevMonthDay(monthsBack, day) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - monthsBack, day, 12, 0, 0);
}

async function seed() {
  await connectDB();
  await Transaction.deleteMany({});

  const sampleTransactions = [
    // Current month income
    { type: 'income', amount: 4800, category: 'Salary', description: 'Monthly Software Salary', date: daysAgo(12), paymentMethod: 'Bank Transfer' },
    { type: 'income', amount: 650, category: 'Freelance', description: 'UI Consulting Sprint', date: daysAgo(5), paymentMethod: 'Bank Transfer' },

    // Current month expenses — Food is intentionally highest to showcase "YOU SPEND MORE ON FOOD"
    { type: 'expense', amount: 185.40, category: 'Food', description: 'Whole Foods Market Groceries', date: daysAgo(11), paymentMethod: 'Card' },
    { type: 'expense', amount: 74.50, category: 'Food', description: 'Sushi Dinner with Friends', date: daysAgo(9), paymentMethod: 'Card' },
    { type: 'expense', amount: 142.20, category: 'Food', description: 'Weekly Meal Prep & Organic Produce', date: daysAgo(6), paymentMethod: 'Card' },
    { type: 'expense', amount: 22.80, category: 'Food', description: 'Artisan Coffee & Croissant', date: daysAgo(4), paymentMethod: 'UPI' },
    { type: 'expense', amount: 68.00, category: 'Food', description: 'Weekend Brunch', date: daysAgo(2), paymentMethod: 'Card' },
    { type: 'expense', amount: 19.50, category: 'Food', description: 'Smoothie & Lunch Bowl', date: daysAgo(1), paymentMethod: 'Card' },

    { type: 'expense', amount: 420.00, category: 'Housing', description: 'Apartment Shared Utilities & Maintenance', date: daysAgo(10), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 135.00, category: 'Transport', description: 'Metro Pass & Uber Rides', date: daysAgo(8), paymentMethod: 'Card' },
    { type: 'expense', amount: 210.00, category: 'Shopping', description: 'Wireless Accessories & Desk Mat', date: daysAgo(7), paymentMethod: 'Card' },
    { type: 'expense', amount: 64.99, category: 'Utilities', description: 'Fiber Internet Plan', date: daysAgo(5), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 48.00, category: 'Entertainment', description: 'Cinema & Streaming Bundle', date: daysAgo(3), paymentMethod: 'Card' },
    { type: 'expense', amount: 18.00, category: 'Health', description: 'Pharmacy Vitamins', date: daysAgo(2), paymentMethod: 'Cash' },

    // Previous month (1 month ago)
    { type: 'income', amount: 4800, category: 'Salary', description: 'Monthly Software Salary', date: prevMonthDay(1, 2), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 390, category: 'Food', description: 'Groceries & Dining', date: prevMonthDay(1, 14), paymentMethod: 'Card' },
    { type: 'expense', amount: 420, category: 'Housing', description: 'Apartment Utilities', date: prevMonthDay(1, 5), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 160, category: 'Transport', description: 'Commute & Fuel', date: prevMonthDay(1, 18), paymentMethod: 'Card' },
    { type: 'expense', amount: 140, category: 'Shopping', description: 'Apparel', date: prevMonthDay(1, 22), paymentMethod: 'Card' },

    // 2 months ago
    { type: 'income', amount: 4600, category: 'Salary', description: 'Monthly Software Salary', date: prevMonthDay(2, 2), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 340, category: 'Food', description: 'Groceries & Restaurants', date: prevMonthDay(2, 12), paymentMethod: 'Card' },
    { type: 'expense', amount: 420, category: 'Housing', description: 'Apartment Utilities', date: prevMonthDay(2, 5), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 220, category: 'Travel', description: 'Weekend Train Trip', date: prevMonthDay(2, 20), paymentMethod: 'Card' },

    // 3 months ago
    { type: 'income', amount: 4600, category: 'Salary', description: 'Monthly Software Salary', date: prevMonthDay(3, 2), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 310, category: 'Food', description: 'Groceries', date: prevMonthDay(3, 15), paymentMethod: 'Card' },
    { type: 'expense', amount: 420, category: 'Housing', description: 'Apartment Utilities', date: prevMonthDay(3, 5), paymentMethod: 'Bank Transfer' },
    { type: 'expense', amount: 180, category: 'Entertainment', description: 'Concert Tickets', date: prevMonthDay(3, 21), paymentMethod: 'Card' },
  ];

  await Transaction.insertMany(sampleTransactions);
  console.log(`Seeded ${sampleTransactions.length} sample transactions into MongoDB.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
