# 🛒 AI Perishable Stock Rescue System

An AI-powered inventory forecasting and food waste mitigation platform designed for supermarkets, grocery retailers, and restaurants.

---

## 📌 Problem Statement
Perishable products (dairy, seafood, meat, berries, bakery goods) have strict shelf-life constraints. When retail velocity is misaligned with expiry dates, millions of tons of edible food are wasted, inflicting heavy financial losses on merchants and expanding global carbon footprints.

## 💡 Solution
**AI Perishable Stock Rescue** combines:
1. **Machine Learning Demand Prediction (OLS Linear Regression & Moving Averages)** on historical Point-of-Sale (POS) time-series.
2. **Dynamic Risk Scoring Formula**:
   $$\text{Leftover Stock} = \max(0, \text{Stock} - (\text{Predicted Daily Demand} \times \text{Days to Expiry}))$$
3. **Automated AI Recommendation Engine**: Suggests optimal flash markdowns (15%, 30%, 50%), endcap re-positioning, or food bank donations to reclaim revenue before loss is locked in.

---

## 🏗 System Architecture

```
┌────────────────────────────────────────────────────────┐
│               React 19 + TypeScript Frontend           │
│  (Dashboard, Inventory CRUD, ML Charts, Simulator)     │
└───────────────────────────┬────────────────────────────┘
                            │ REST API (JSON)
┌───────────────────────────▼────────────────────────────┐
│                  FastAPI Backend Server                │
│  (Async Route Handlers, Pydantic Schema Validation)    │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│               Scikit-Learn ML Engine                   │
│   (OLS Linear Regression, Elasticity Simulation)       │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│              SQLite / PostgreSQL Database              │
│    (Products, Sales Records, Rescued Actions Log)      │
└────────────────────────────────────────────────────────┘
```

---

## 🚀 Key Features

* **7-Day Expiry Radar**: Interactive timeline visualizing units expiring and potential dollar loss by day.
* **Product Detail Inspector**: Visual countdown clock, historical vs. predicted sales charts, and R² model confidence score.
* **What-If Markdown Simulator**: Adjust promotional discounts and see live sales velocity increases and risk elimination in real time.
* **Waste & Carbon Analytics**: Track gross revenue rescued, food waste units diverted from landfill, and kg of CO₂e emissions averted.
* **FastAPI Reference Hub**: Exportable Python backend code, Pydantic models, and SQLite/PostgreSQL schemas ready for production.

---

## 💻 Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Radix UI / shadcn
- **Backend / ML Specs**: Python 3.11, FastAPI, Pandas, NumPy, Scikit-learn
- **State & Persistence**: Context API + LocalStorage + SQLite compatible schema

---

## 🛠 Local Setup Instructions

```bash
# 1. Clone repository
git clone https://github.com/your-username/ai-perishable-stock-rescue.git
cd ai-perishable-stock-rescue

# 2. Install Node dependencies
npm install

# 3. Start development server
npm run dev
```

Visit `http://localhost:8080` in your browser.