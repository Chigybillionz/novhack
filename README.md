# Stockpile

A modern, high-fidelity financial intelligence, voice-first bookkeeping, and sustainable credit scoring platform tailored for informal merchants, market traders, and micro-enterprises.

Built for **TCC'26 — Calabar Build Hackathon (Tech Conference Calabar 2026)**: AI-powered solutions to solve real local problems.

---

## 📱 Overview

**Stockpile** bridges informal African market commerce into the formal financial ecosystem. Traditional accounting apps fail in open-air markets because traders cannot type while measuring goods or haggling. Stockpile solves this with hands-free **AI voice trade logging** (via Google Gemini), an **audited financial netting engine**, and an advanced **Sustainable Finance & Financial Inclusion ML Engine** that scores creditworthiness and resource efficiency using micro-behavioral and macro-economic data.

---

## ✨ Key Features

- **🎙️ Voice-First Trade Recording** - Speak trades in plain English, Nigerian Pidgin, Efik, Yoruba, Igbo, or Hausa; Gemini AI extracts amounts, categories, and credit terms within seconds.
- **🤖 Voice AI Business Coach ("Ask Your Ledger")** - Tap the mic and ask *"Who owe me money pass?"* or *"How much I gain this week?"* to query live MongoDB sales, debtors, and inventory in English, Pidgin, or Efik.
- **⚖️ Audited Financial Netting Engine** - Prevents false revenue inflation by netting debt repayments against cash outflow rather than treating recovery as new sales profit.
- **🌱 Sustainable Finance & Inclusion ML Engine** - Dual-target machine learning system predicting **Credit Readiness** (82.7% accuracy, 0.833 ROC-AUC) and **Sustainability & Resource Efficiency** (0.950 $R^2$, 1.74 MAE).
- **🌍 Cross-Country Macro Insights** - Fuses World Bank Global Findex (2025) and IMF Financial Access Survey (FAS) across 20 emerging economies to benchmark merchant performance.
- **📒 Debt & Credit Ledger** - Automated payment reminders, debtor profiling, and credit recovery netting.
- **📊 Real-Time Financial Health Card** - Dynamic dashboard widget (`SustainabilityCreditCard`) displaying credit tier badges, working capital health, and eco-restocking recommendations.
- **🔐 Enterprise-Grade Security** - Trade PIN authorization, JWT session tokens, and strict GDPR/NDPR data portability and deletion controls.

---

## 🏗️ Project Structure

```text
novhack/
├── backend/                           # Node.js + Express REST API
│   ├── src/
│   │   ├── controllers/               # Auth, Transactions, Debtors, Products, AI, Savings
│   │   ├── middleware/                # JWT authentication and request validation
│   │   ├── models/                    # Mongoose schemas (User, Transaction, Debtor, Product)
│   │   ├── routes/                    # API endpoints (/api/transactions, /api/debtors, etc.)
│   │   └── utils/                     # Audited financial engine calculation utilities
│   ├── package.json                   # Backend dependencies & Node engine definition
│   └── .env.example                   # Environment variable template
│
├── frontend/                          # React 19 + Vite + TailwindCSS application
│   ├── src/
│   │   ├── components/                # Dashboard, SustainabilityCreditCard, Pulse, Ledger
│   │   ├── services/                  # API client services (Transactions, Debtors, Auth)
│   │   ├── i18n/                      # Multilingual translations (English, Pidgin, Efik, Yoruba, Igbo, Hausa)
│   │   └── App.jsx                    # Core routing and financial state management
│   ├── package.json                   # Frontend dependencies
│   └── vite.config.js                 # Vite build tooling
│
├── ml-engine/                         # TCC'26 Sustainable Finance & Inclusion ML Engine
│   ├── data/                          # UCI Credit Card (30k rows), Global Findex, IMF FAS
│   ├── artifacts/                     # Trained models (.joblib), scalers, and country insights (.json)
│   ├── src/
│   │   ├── preprocess.py              # Behavioral feature engineering & macro context fusion
│   │   ├── train.py                   # Dual-target model training (RandomForest Classifier & Regressor)
│   │   ├── insights.py                # Cross-country inclusion & sustainability analytics
│   │   └── predict_service.py         # FastAPI microservice (/score-merchant, /country-insights)
│   ├── requirements.txt               # Python ML & FastAPI dependencies
│   └── README.md                      # Detailed ML architecture documentation
│
├── render.yaml                        # Infrastructure-as-Code Blueprint for Render cloud hosting
├── README.md                          # Project documentation
└── .gitignore                         # Git exclusion rules
```

---

## 🛠️ Tech Stack

### Web & API
- **Frontend:** React `^19.0.0`, Vite, TailwindCSS, Lucide React, React Router DOM
- **Backend:** Node.js `>=18.0.0`, Express `^5.0.0`, MongoDB, Mongoose, JWT, Bcrypt
- **Voice AI:** Google Gemini API (Multilingual audio transcription & entity extraction)

### Machine Learning Engine (TCC'26)
- **Frameworks:** Python 3.11+, Scikit-Learn, Pandas, NumPy, Joblib
- **Microservice:** FastAPI, Uvicorn, Pydantic
- **Datasets:** Kaggle UCI Credit Card (30,000 records), World Bank Global Findex (2025), IMF Financial Access Survey (FAS)

---

## 🚀 Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Chigybillionz/novhack.git
cd novhack
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in `backend/`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```
Start backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Create a `.env.local` file in `frontend/`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_ML_API_URL=http://localhost:8000
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_APP_NAME=Stockpile
```
Start frontend:
```bash
npm run dev
```

### 4. ML Engine Setup (TCC'26)
```bash
cd ../ml-engine
pip install -r requirements.txt
python src/preprocess.py
python src/train.py
python src/insights.py
python src/predict_service.py
```
FastAPI runs on `http://localhost:8000` (Interactive Swagger Docs at `http://localhost:8000/docs`).

---

## ☁️ Hosting Backend on Render

You can host the Node.js backend on **[Render](https://render.com)** using either the automated Blueprint or manual web service setup.

### Option A: Manual Web Service Setup (Step-by-Step)

1. **Sign in to Render**:
   - Go to [dashboard.render.com](https://dashboard.render.com/) and sign in with your GitHub account.

2. **Create New Web Service**:
   - Click **New +** ➔ **Web Service**.
   - Connect your repository: `https://github.com/Chigybillionz/novhack`.

3. **Configure Settings**:
   - **Name:** `stockpile-backend` (or your preferred name)
   - **Region:** Frankfurt (EU Central) or Oregon (US West)
   - **Branch:** `main`
   - **Root Directory:** `backend` *(⚠️ Important: must be set to `backend`)*
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`

4. **Add Environment Variables**:
   Under the **Environment Variables** section, add:
   | Key | Value | Notes |
   | --- | --- | --- |
   | `NODE_ENV` | `production` | Production mode |
   | `MONGO_URI` | `mongodb+srv://...` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | *(Random 32-char string)* | e.g. `c83f98a12e84...` |
   | `GEMINI_API_KEY` | *(Your Gemini API key)* | For voice transcription & AI insights |

5. **Configure Health Check Path**:
   - Click **Advanced** settings.
   - Set **Health Check Path** to: `/health` (Stockpile has a built-in health endpoint).

6. **Deploy**:
   - Click **Create Web Service**.
   - Render will build and deploy your service. Once live, you will get a public URL like:
     `https://stockpile-backend.onrender.com`

7. **Connect Frontend to Render Backend**:
   - In your frontend deployment (e.g. Vercel) or local `.env.local`, set:
     ```env
     VITE_API_URL=https://stockpile-backend.onrender.com/api
     ```

---

### Option B: Blueprint Deployment (`render.yaml`)

This repository contains a ready-to-use `render.yaml` file:
1. In your Render Dashboard, click **New +** ➔ **Blueprint**.
2. Select your `Chigybillionz/novhack` repository.
3. Render automatically reads `render.yaml`, configures the `backend` root directory, build/start commands, and health checks.
4. Input your `MONGO_URI` and `GEMINI_API_KEY` when prompted and click **Apply**.

---

## 🧠 TCC'26 ML Engine Performance

| Model | Target | Algorithm | Key Metrics |
| --- | --- | --- | --- |
| **Financial Inclusion Classifier** | Credit Readiness (0 or 1) | `RandomForestClassifier` (200 trees, balanced) | **ROC-AUC: 0.8327**, **Accuracy: 82.7%**, **Precision: 87.8%**, **Recall: 89.1%**, **F1: 0.8843** |
| **Sustainability Regressor** | Resource Efficiency (0 - 100) | `RandomForestRegressor` (150 trees) | **$R^2$: 0.9501**, **MAE: 1.74 pts**, **RMSE: 2.21 pts** |

### API Endpoints:
- `POST /score-merchant` - Scores credit readiness, capital utilization, and sustainability with custom green financing recommendations.
- `GET /country-insights` - Returns inclusion and sustainability benchmarks across 20 emerging economies.
- `GET /drivers` - Statistical correlations and policy recommendations for informal commerce.
- `GET /health` - Microservice health status.

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Links

- **GitHub Repository:** [https://github.com/Chigybillionz/novhack.git](https://github.com/Chigybillionz/novhack.git)
- **Author:** [Chigybillionz](https://github.com/Chigybillionz)

---

**Last Updated:** November 2026 • **Version:** 1.0.0
