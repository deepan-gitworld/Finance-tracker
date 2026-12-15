# Clarity — Personal Finance Tracker with Local Offline AI

An Apple-inspired personal finance tracker built with **React**, **Node.js + Express**, **MongoDB**, and **Chart.js**.

### Why It's Best
- **Zero API Cost ($0.00):** Built-in statistical & behavioral AI engine runs 100% locally — no OpenAI/Gemini API keys or billing required.
- **Works 100% Offline:** Uses your local MongoDB instance (`mongodb://127.0.0.1:27017/personal_finance`) plus an automatic browser `localStorage` cache & sync queue if the server is temporarily offline.
- **Apple-Grade UI:** Frosted glass navigation, SF-style typography, dark/light mode, smooth transitions, and responsive Chart.js visualizations.
- **Smart AI Insights:** Automatically detects dominant spending (e.g., `"YOU SPEND MORE ON FOOD"`), month-over-month spikes, 50/30/20 savings rate health, weekend spending habits, micro-spending leaks, and end-of-month projections.
- **Monthly Report:** Full category breakdown with month-over-month comparisons, CSV export, and Print/PDF support.

---

## Run in VS Code

### 1. Start Local MongoDB (macOS Homebrew)
```bash
brew services start mongodb-community
```

### 2. Install Dependencies
Open the `finance-tracker` folder in VS Code, open the integrated terminal, and run:
```bash
npm run install-all
```

### 3. Seed Sample Data (Optional — triggers `"YOU SPEND MORE ON FOOD"`)
```bash
npm run seed
```

### 4. Start Backend & Frontend (in 2 terminal tabs)
**Terminal 1 (Backend on port 5001):**
```bash
npm run dev:backend
```

**Terminal 2 (Frontend on port 5173):**
```bash
npm run dev:frontend
```

Open **http://localhost:5173** in your browser.

---

## Push to GitHub

```bash
cd finance-tracker
git init
git add .
git commit -m "Initial commit: Clarity personal finance tracker with offline AI"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```
