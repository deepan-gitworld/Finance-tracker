# Finance: personal finance tracker with free, offline "AI" insights

React + Vite, Node.js + Express, MongoDB, Recharts. No paid API, no keys, works offline.

## Features
- Add income and expenses (INR, change in `client/src/insights.js`)
- Charts: spending by category, daily spending, 6-month income vs expense
- Insights such as **"You spend more on Food"**, category changes vs last month, savings rate, daily pace and month-end projection
- Monthly report with a "Save as PDF" button
- Offline first: the app opens without internet, and entries made offline sync to MongoDB when you reconnect
- Apple-style UI: blur nav, large type, soft motion, automatic dark mode

## Why there is no API cost
The insights are rules and arithmetic that run in the browser (`client/src/insights.js`). Nothing leaves your machine, so it is free and private.

## Requirements
Node.js 18.11+, MongoDB running locally, VS Code, Git.

## Run it
1. Start MongoDB in a terminal (keep it running):
   - macOS (Homebrew): `brew services start mongodb-community` or `mongod --dbpath ~/data/db`
   - Linux: `sudo systemctl start mongod`
   - Windows: `net start MongoDB`
2. Open this folder in VS Code (`code .`), then in the VS Code terminal:
   ```bash
   npm run setup     # installs root, server and client packages
   npm run seed      # optional: adds demo transactions
   npm run dev       # API on :5000, app on http://localhost:5173
   ```
3. Open http://localhost:5173

Config is in `server/.env` (copy of `.env.example`). Change `MONGO_URI` if your Mongo is elsewhere.

## Test offline mode
Production build (the service worker only runs here):
```bash
npm run build
npm start          # http://localhost:5000
```
Open the app once, then stop the server (or turn off Wi-Fi) and reload. The app still opens. Add an expense: the status pill shows "Offline · 1 waiting". Start the server again and it syncs.

## Push to GitHub
Create an empty repo on github.com first, then:
```bash
git init
git add .
git commit -m "Finance tracker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/finance-tracker.git
git push -u origin main
```
`.gitignore` already excludes `node_modules` and `.env`.

## Structure
```
server/   index.js (API), Tx.js (Mongo model), seed.js
client/src/
  App.jsx       UI, charts, add sheet, report
  insights.js   the insight engine
  store.js      offline-first data + sync queue
  styles.css    Apple-style design
client/public/sw.js   offline cache
```

## Add your own insight
Open `client/src/insights.js` and push to the `I` array, e.g. `I.push({ icon: '☕', title: '...', text: '...' })`. The first item is shown as the big banner.

## Troubleshooting
- "MongoDB connection failed": mongod is not running (step 1).
- Port 5000 busy: change `PORT` in `server/.env` and the proxy in `client/vite.config.js`.
