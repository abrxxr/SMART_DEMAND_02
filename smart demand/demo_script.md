# SmartDemand — Winning Demo Script

> Use this as your guide when presenting to judges. Each section is a beat in the story.

---

## Opening (30 seconds)

*"Every day, small and medium retailers face one problem — they don't know how much stock to order. Order too little? You lose sales. Order too much? You lose money. Neither of those is acceptable. That's why we built SmartDemand."*

---

## Problem Statement (30 seconds)

*"Retailers lose an estimated $1.75 trillion globally every year from poor inventory management. The tools that exist today are either too expensive for small retailers, or too simple to be useful."*

---

## Solution Demo (2 minutes — show the dashboard live)

1. Open `frontend/index.html`
2. Select a product from the dropdown — say **Wireless Earbuds**
3. Select next Saturday's date (show weekend effect)
4. Click **Run Analysis**

**Say this while the result loads:**

*"We trained an XGBoost model on 2 years of historical sales data, capturing seasonal patterns and day-of-week trends."*

**Point to the screen:**

*"Here, the model predicts we'll need 72 units. It recommends we stock 83 — that 15% safety buffer accounts for supplier delays. Risk level? LOW. No waste, no stockout."*

5. **Scroll to the AI Explanation panel**

*"Most AI models are a black box. Ours isn't. This Explainability Engine tells the store manager exactly WHY the model predicted this number. Retailers need to trust the tool — this feature builds that trust."*

---

## Technical Depth (30 seconds)

- **ML**: XGBoost Regressor, trained per product
- **Features**: day-of-week, weekend flag, monthly seasonality
- **Accuracy**: 88–95% on test holdout depending on product
- **Stack**: FastAPI backend, Chart.js frontend, hosted locally — can be deployed on any cloud

---

## Business Model (30 seconds)

*"We see this as a SaaS platform. Small retailers pay ₹999/month — less than the loss from a single bad order. Larger chains get enterprise pricing with multi-location support."*

---

## Closing (15 seconds)

*"SmartDemand turns sales history into a competitive advantage. Thank you."*

---

**Tips:**
- Speak slowly and confidently.
- Pause after showing the prediction number — let judges absorb it.
- If asked about data: *"We use the retailer's own historical CSV — no data leaves their system."*
