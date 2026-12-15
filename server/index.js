require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Tx = require('./Tx');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/transactions', async (_, res) => res.json(await Tx.find().sort({ date: -1 })));
app.post('/api/transactions', async (req, res) => {
  try { res.status(201).json(await Tx.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
app.delete('/api/transactions/:id', async (req, res) => {
  await Tx.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Serve the built React app in production (npm run build, then npm start)
const dist = path.join(__dirname, '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));
}

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/finance-tracker')
  .then(() => app.listen(PORT, () => console.log(`API ready on http://localhost:${PORT}`)))
  .catch(e => { console.error('MongoDB connection failed. Is mongod running?\n', e.message); process.exit(1); });
