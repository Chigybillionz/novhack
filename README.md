# Stockpile

A modern, high-fidelity financial intelligence, voice-first bookkeeping, and sustainable credit scoring platform tailored for informal merchants, market traders, and micro-enterprises.

Built for **TCC'26 — Calabar Build Hackathon (Tech Conference Calabar 2026)**: AI-powered solutions to solve real local problems.

---

## 📱 Overview

**Stockpile** bridges informal African market commerce into the formal financial ecosystem. Traditional accounting apps fail in open-air markets because traders cannot type while measuring goods or haggling. Stockpile solves this with hands-free **AI voice trade logging** (via Google Gemini), an **audited financial netting engine**, and a **transparent credit readiness score** computed only from the merchant's own recorded sales, expenses and cash.

---

## ✨ Key Features

- **🎙️ Voice-First Trade Recording** - Speak trades in plain English, Nigerian Pidgin, Efik, Yoruba, Igbo, or Hausa; Gemini AI extracts amounts, categories, and credit terms within seconds.
- **🤖 Voice AI Business Coach ("Ask Your Ledger")** - Tap the mic and ask *"Who owe me money pass?"* or *"How much I gain this week?"* to query live MongoDB sales, debtors, and inventory in English, Pidgin, or Efik.
- **⚖️ Audited Financial Netting Engine** - Prevents false revenue inflation by netting debt repayments against cash outflow rather than treating recovery as new sales profit.
- **🎯 Transparent Credit Readiness** - A 0–100 score built from ledger activity, income-to-expense coverage, recording consistency and cash buffer. Every point is explainable to the merchant and to a lender — no black-box model.
- **📒 Debt & Credit Ledger** - Automated payment reminders, debtor profiling, and credit recovery netting.
- **📊 Real-Time Financial Health Card** - Dashboard widget (`SustainabilityCreditCard`) showing credit tier, record consistency, income vs expenses and concrete next steps to raise the score.
- **🔐 Enterprise-Grade Security** - Trade PIN authorization, JWT session tokens, and strict GDPR/NDPR data portability and deletion controls.

---

## 🏗️ Project Structure

```text
novhack/
├── backend/                           # Node.js + Express REST API
│   ├── src/
│   │   ├── controllers/               # Auth, Transactions, Debtors, AI, Savings
│   │   ├── middleware/                # JWT authentication and request validation
│   │   ├── models/                    # Mongoose schemas (User, Transaction, Debtor)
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
├── render.yaml                        # Infrastructure-as-Code Blueprint for Render cloud hosting
├── README.md                          # Project documentation
└── .gitignore                         # Git exclusion rules
```

---

## 🛠️ Tech Stack

### Web & API
- **Frontend:** React `^19.0.0`, Vite, TailwindCSS, Lucide React, React Router DOM
- **Backend:** Node.js `>=18.0.0`, Express `^5.0.0`, MongoDB, Mongoose, JWT, Bcrypt
- **Voice AI:** ElevenLabs Scribe (speech-to-text) with Google Gemini audio analysis and fallback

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
# Optional but recommended: without it, voice recordings go to Gemini as raw
# audio (slower, quota-heavy) instead of being transcribed first.
ELEVENLABS_API_KEY=your_elevenlabs_api_key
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
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_APP_NAME=Stockpile
```
Start frontend:
```bash
npm run dev
```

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
4. Input your `MONGO_URI`, `GEMINI_API_KEY` and (optionally) `ELEVENLABS_API_KEY` when prompted and click **Apply**.

---

## 🎯 Credit Readiness Scoring

The score lives in `frontend/src/services/creditProfile.js` and is derived purely from the merchant's ledger:

| Component | Weight | What it rewards |
| --- | --- | --- |
| Recording activity | 30 | More recorded entries, up to 15 |
| Income vs expenses | 30 | Income covering expenses (coverage ratio) |
| Record consistency | 25 | Days with at least one entry in the last 30 days |
| Cash buffer | 15 | Positive available cash relative to spending |

Scores above 80 read as *Prime Creditworthy*, 60–79 *Credit Ready*, 40–59 *Building History*, below 40 *Early History*. The label is explicitly indicative — it never claims a lender has approved credit.

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Links

- **GitHub Repository:** [https://github.com/Chigybillionz/novhack.git](https://github.com/Chigybillionz/novhack.git)
- **Author:** [Chigybillionz](https://github.com/Chigybillionz)

---

**Last Updated:** November 2026 • **Version:** 1.0.0
