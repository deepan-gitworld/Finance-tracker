require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const transactionRoutes = require('./routes/transactions');
const insightRoutes = require('./routes/insights');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: 'offline-local',
    apiCost: '$0.00',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/transactions', transactionRoutes);
app.use('/api/insights', insightRoutes);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Personal Finance API running at http://localhost:${PORT}`);
  });
});
