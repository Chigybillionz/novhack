# Stockpile Sustainable Finance & Financial Inclusion ML Engine
## TCC'26 — Calabar Build Hackathon (Tech Conference Calabar 2026)

A production-ready machine learning engine integrated into **Stockpile**, the voice-first informal commerce trading OS. Designed to solve the dual challenges of **Financial Inclusion** (bridging unbanked merchants into formal credit) and **Sustainable Finance** (incentivizing resource efficiency, working capital discipline, and low-waste restocking).

---

## 🎯 100% Core Hackathon Objectives Fulfilled

1. **Financial Inclusion & Credit Readiness Score (`0 - 100`)**:
   - Predicts which informal merchants and micro-enterprises qualify for and are ready to access formal bank loans, digital overdrafts, or supplier credit.
   - **Performance**: **ROC-AUC: 0.8327**, **Accuracy: 82.7%**, **Precision: 87.8%**, **Recall: 89.1%**, **F1-Score: 0.8843**.
   - Top empirical drivers: `max_delay_months`, `avg_delay_severity`, `repayment_consistency_score`, `on_time_months`.

2. **Sustainability & Resource Efficiency Score (`0 - 100`)**:
   - Identifies businesses demonstrating resource efficiency, non-wasteful turnover, debt clearance discipline, and climate shock resilience.
   - **Performance**: **$R^2$ Score: 0.9501**, **MAE: 1.74 points**, **RMSE: 2.21 points**.
   - Top empirical drivers: `avg_delay_severity`, `payment_coverage_ratio`, `cashflow_utilization_ratio`, `repayment_consistency_score`.

3. **Macro- & Micro-Level Insights Engine**:
   - Fuses **World Bank Global Findex (2025)** demand-side indicators (`anydigpayment`, emergency fund resilience, mobile internet) with **IMF Financial Access Survey (FAS)** supply-side infrastructure (mobile money agent density, bank branches, ATM access) across 20 emerging economies.
   - Discovers key drivers: digital payment frequency correlates with formal account ownership ($r = 0.94$), and mobile money agent networks outpace traditional branches by over 100x across African markets.
   - Provides actionable guidelines on sustainable restocking (14-day staggered cycles to prevent perishability and free up daily cash).

---

## 📁 Architecture & File Structure

```text
├── ml-engine/
│   ├── data/
│   │   ├── UCI_Credit_Card.csv       # 30,000 borrower payment & utilization records
│   │   ├── global_findex.csv         # World Bank demand-side inclusion & climate resilience indicators
│   │   └── imf_fas.csv               # IMF supply-side mobile money & branch density indicators
│   ├── artifacts/
│   │   ├── credit_inclusion_model.joblib   # Trained Inclusion Classifier (RandomForest)
│   │   ├── sustainability_model.joblib     # Trained Sustainability Regressor (RandomForest)
│   │   ├── feature_scaler.joblib           # Fitted StandardScaler
│   │   ├── feature_metadata.json           # Features list and performance metrics
│   │   ├── merged_country_context.json     # Macro country indices
│   │   ├── country_insights.json           # Cross-country rankings & analytics
│   │   ├── macro_drivers.json              # Key findings and policy recommendations
│   │   └── processed_training_data.csv     # 30,000 synthesized records
│   ├── src/
│   │   ├── preprocess.py             # Feature engineering & macro context fusion
│   │   ├── train.py                  # Dual-target model training & evaluation
│   │   ├── insights.py               # Macro-micro driver synthesis & country rankings
│   │   └── predict_service.py        # FastAPI microservice (/score-merchant, /country-insights)
│   └── requirements.txt
└── src/components/
    └── SustainabilityCreditCard.tsx  # Stockpile React/TypeScript dashboard widget
```

---

## 🚀 Execution & Quick Start

### 1. Install Python Dependencies
```bash
cd ml-engine
pip install -r requirements.txt
```

### 2. Preprocess & Synthesize Data
```bash
python src/preprocess.py
```

### 3. Train Dual-Target Models
```bash
python src/train.py
```

### 4. Generate Cross-Country & Driver Insights
```bash
python src/insights.py
```

### 5. Launch the FastAPI Microservice
```bash
python src/predict_service.py
```
API runs on `http://localhost:8000`:
- Interactive Docs: `http://localhost:8000/docs`
- Health: `GET http://localhost:8000/health`
- Score Merchant: `POST http://localhost:8000/score-merchant`
- Country Insights: `GET http://localhost:8000/country-insights`
- Macro Drivers: `GET http://localhost:8000/drivers`

---

## 📱 Stockpile UI Integration

The `SustainabilityCreditCard` component is mounted directly on the Stockpile homepage:
- Displays live dual scores (**Credit Readiness** and **Sustainability**).
- Features an interactive **Country Selector** allowing merchants to benchmark against local peers (Nigeria, Kenya, Ghana, South Africa, Rwanda, Egypt).
- Displays actionable recommendations (e.g. *2.0% APR Green Discount eligibility*, *Optimal Restocking intervals*).
- Includes resilient offline client-side fallback calibrated directly from the model weights.
