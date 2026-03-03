# SmartDemand AI — Retail Demand Forecasting

> Predict product demand for the next week using machine learning and take the guesswork out of inventory.

## Tech Stack

- **Backend**: Python, FastAPI, XGBoost, scikit-learn, pandas
- **Frontend**: HTML, CSS, JavaScript, Chart.js
- **ML Model**: XGBoost Regressor trained on 2 years of synthetic retail sales data

## Getting Started

### 1. Install dependencies
```bash
py -m pip install -r backend/requirements.txt
```

### 2. Generate training data
```bash
py backend/generate_data.py
```
This creates `backend/data/historical_sales.csv` with 2 years of realistic retail sales.

### 3. Start the AI API server
```bash
py backend/main.py
```
The API runs on `http://localhost:8000`. Open your browser and verify it returns `{"status":"online"}`.

### 4. Open the Dashboard
Open `frontend/index.html` in your browser. Select a product, pick a date, and click **Run Analysis**.

---

## Project Structure

```
smart demand/
├── backend/
│   ├── generate_data.py   # Synthetic data generator
│   ├── model.py           # XGBoost demand prediction model
│   ├── main.py            # FastAPI server
│   └── requirements.txt
├── frontend/
│   ├── index.html         # Main dashboard
│   ├── styles.css         # Premium glassmorphism UI
│   └── app.js             # Chart.js + API integration
└── README.md
```

## Key Features

| Feature | Detail |
|---|---|
| Demand Forecasting | XGBoost model with seasonal & weekly patterns |
| Business Recommendations | Recommended stock + overstock risk rating |
| AI Explainability | Human-readable reasoning for every prediction |
| Premium Dashboard | Real-time chart, animated metrics, dark-mode UI |

## Demo Pitch

> *"SmartDemand uses machine learning to predict product demand and helps retailers optimize inventory — reducing losses and increasing profit margins."*

---

*Built for hackathon demonstration. Synthetic data is used for training.*
