# Stockpile

A voice-first bookkeeping and credit-ledger platform for informal merchants, market traders, and micro-enterprises.

Built for **TCC'26 — Calabar Build Hackathon (Tech Conference Calabar 2026)**: AI-powered solutions to real local problems.

---

## 👥 Team

| Name | Role |
| --- | --- |
| **Okorie Chigozie** | Sole developer — design, frontend, backend, AI integration, and deployment |

---

## 📱 What the Project Does

Traders in open-air markets cannot stop to type while measuring goods, haggling, or serving a queue. Traditional accounting apps assume a desk, a keyboard, and clean English — none of which fit a busy stall.

**Stockpile** lets a merchant record a trade by **speaking it**, then turns those spoken trades into clean books:

- Speech is transcribed and parsed into a structured transaction (type, amount, description, category, credit terms).
- Every sale, expense, repayment, and credit sale is kept in one auditable ledger.
- The merchant can **ask the ledger questions out loud** ("Who owe me money pass?", "How much I gain this week?") and get answers grounded in their real data.
- A **netting engine** prevents fake profit: recovering a debt is not new revenue, so repayments are netted against cash outflow instead of inflating sales.
- The result is a trustworthy record a merchant can show a lender, cooperative, or microfinance partner.

The app is mobile-first, works in six languages (English, Nigerian Pidgin, Efik/Ibibio, Yoruba, Igbo, Hausa), and is protected by a trade PIN plus JWT sessions.

---

## ✨ Features Built During the Sprint

### Voice & AI
- **🎙️ Voice-first trade recording** — record a trade, get an AI-extracted transaction on a confirmation screen, then confirm or edit before it is saved.
- **🤖 Voice AI Business Coach ("Ask Your Ledger")** — ask questions by voice or text about sales, profit, cash, inventory, and debtors; answers come from the merchant's own MongoDB records.
- **📊 Weekly / daily / monthly pulse** — an AI-written summary of business performance, with optional spoken audio playback.
- **🌍 Multilingual input and UI** — English, Nigerian Pidgin, Efik/Ibibio, Yoruba, Igbo, and Hausa.

### Money & Ledger
- **⚖️ Audited financial netting engine** — debt recovery is netted against cash outflow, never counted as fresh sales profit.
- **📒 Debt & credit ledger** — credit sales, debtor profiles, repayment logging, credit resolution, and saved WhatsApp numbers for payment reminders.
- **🐷 Daily savings co-pilot** — recommends a safe amount to set aside from today's realized profit, with "save recommended", "save custom", and "keep in business" choices plus history.
- **📈 Daily profit & loss closing** — daily closing invoice, profit/loss card, and transaction window filtering.
- **🔁 Trader-to-trader transfers** — find a merchant by Trader Tag and send money between Stockpile traders, with automatic debt clearance.
- **↩️ Corrections** — erase a wrong ledger entry within 24 hours, or bulk-erase recent cash sales.
- **🔔 Notifications** — in-app notification list, unread badge, and notification settings.

### Accounts, Security & Compliance
- **🔐 Authentication** — email signup/login, hashed passwords, JWT sessions, and trade PIN authorization for sensitive actions.
- **🔑 Account recovery** — email OTP flows for forgot PIN and forgot password.
- **👤 Merchant profile** — business name, market category, profile picture, email, and language preferences.
- **📤 Data portability** — PIN-gated export of the merchant's data with download history.
- **🗑️ Account deletion** — request, cancel, and track deletion status (GDPR/NDPR-aligned).

### Platform
- Responsive React app (mobile shell + desktop layout).
- Express REST API with health endpoints for uptime monitors.
- Render deployment blueprint and Vercel deployment notes.

---

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TailwindCSS, React Router, Lucide icons |
| Backend | Node.js (>=18), Express 5, MongoDB + Mongoose, JWT, bcrypt |
| Speech-to-text | ElevenLabs Scribe (`scribe_v2`) |
| Text-to-speech | ElevenLabs Flash v2.5, with Gemini TTS fallback |
| Language model | Google Gemini (`gemini-3.6-flash`, fallback `gemini-flash-latest`) |
| Email | Nodemailer (Gmail app password or custom SMTP) |

---

## 🚀 How to Run the Project

### Prerequisites
- Node.js 18 or newer
- A MongoDB database (local or MongoDB Atlas)
- A Gemini API key
- Optional: an ElevenLabs API key (without it, voice recordings are sent straight to Gemini)

### 1. Clone the repository
```bash
git clone https://github.com/Chigybillionz/novhack.git
cd novhack
```

### 2. Start the backend
```bash
cd backend
npm install
```

Create `backend/.env` (copy `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/marketpulse
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=your_gemini_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key

# Real email delivery for Forgot PIN / Forgot Password
SMTP_SERVICE=gmail
SMTP_USER=your-sender@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="Stockpile AI <your-sender@gmail.com>"
```

Run it:
```bash
npm run dev      # nodemon, auto-restarts on change
# or
npm start        # plain node
```

The API starts on `http://localhost:5000`. Check `GET /health` for a health response.

### 3. Start the frontend
```bash
cd ../frontend
npm install
```

Create `frontend/.env.local`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Stockpile
```

Run it:
```bash
npm run dev
```

Open `http://localhost:3000`.

### 4. Optional scripts
```bash
# Frontend production build / lint
cd frontend
npm run build
npm run lint

# Frontend unit test
npm test

# Backend tests (plain Node scripts, run individually)
cd backend
node tests/test_empty_scribe_fallback.js
node tests/test_login_email_normalization.js
node tests/test_portability.js
```

### 5. Environment variables reference

**Backend** (`backend/.env`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No (default `5000`) | API port |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Signs session tokens |
| `GEMINI_API_KEY` | Yes | Transaction extraction, coach answers, summaries |
| `ELEVENLABS_API_KEY` | Optional | Scribe speech-to-text and voice playback |
| `SMTP_SERVICE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Optional | PIN/password reset emails |
| `ELEVENLABS_STT_MODEL` / `ELEVENLABS_TTS_MODEL` / `ELEVENLABS_VOICE_ID` | Optional | Voice model overrides |
| `GEMINI_MODEL` / `GEMINI_FALLBACK_MODEL` / `GEMINI_TTS_MODEL` | Optional | Gemini model overrides |

**Frontend** (`frontend/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api`) |
| `VITE_APP_NAME` | Displayed app name |

> `VITE_BACKEND_URL` is also accepted as an alias for `VITE_API_URL`.

---

## 🏗️ Project Structure

```text
novhack/
├── backend/
│   ├── src/
│   │   ├── controllers/       # Auth, transactions, debtors, AI, savings, notifications, portability
│   │   ├── middleware/        # JWT authentication (protect / protectOrEmail)
│   │   ├── models/            # Mongoose schemas (user, transaction, debtor, savings, notification)
│   │   ├── routes/            # /api/welcome-auth, /api/transactions, /api/debtors, /api/ai, ...
│   │   ├── services/          # Gemini, ElevenLabs, coach snapshot, weekly summary, email
│   │   ├── utils/             # Financial engine and helper utilities
│   │   └── index.js           # Express app, health endpoints, DB connection
│   ├── tests/                 # Node test scripts for auth, portability, AI fallback, engine
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/        # Auth, home dashboard, pulse (voice), coach, ledger, savings, landing page
│   │   ├── services/          # API clients (transactions, debtors, auth, savings, voice, Gemini)
│   │   ├── i18n/              # Language context and translations
│   │   └── App.jsx            # Routing and shared financial state
│   └── vite.config.js
├── render.yaml                # Render deployment blueprint
└── README.md
```

### Main API routes

| Base path | Covers |
| --- | --- |
| `/api/welcome-auth` | Signup, login, trade PIN, profile, forgot PIN/password, deletion |
| `/api/transactions` | List/create/delete transactions, financial summary, merchant lookup, transfers |
| `/api/debtors` | Debtors, credit sales, repayments, reminders, resolution |
| `/api/ai` | Voice analysis, business coach, daily/weekly/monthly summaries |
| `/api/savings` | Today's plan, confirm decision, history, stats |
| `/api/notifications` | Notifications and notification settings |
| `/api/portability` | Data export check, request, history, download |
| `/health` | Uptime and DB readiness |

---

## 🤖 AI Tools

### AI tools used to build the sprint
- **Codebuff (Buffy)** — AI coding agent used as a pair programmer for implementation, debugging, refactoring, and documentation.
- **Google Gemini** — also used during development to test prompts and model responses for transaction extraction and coach answers.

### AI services built into the product
- **Google Gemini** (`gemini-3.6-flash`, fallback `gemini-flash-latest`) — extracts transaction type, amount, description, and category from audio or transcript; answers ledger questions; writes daily/weekly/monthly summaries; provides TTS fallback via `gemini-2.5-flash-preview-tts`.
- **ElevenLabs Scribe** (`scribe_v2`) — primary speech-to-text for trade recordings and spoken coach questions.
- **ElevenLabs Flash v2.5** (`eleven_flash_v2_5`) — text-to-speech for spoken summaries and coach replies.

**Fallback behavior:** if ElevenLabs is not configured, fails, or returns an empty transcript, the backend sends the raw audio to Gemini so voice logging still works. If Gemini cannot analyze the clip, the API returns the transcript instead of inventing a transaction.

---

## ☁️ Deployment

### Backend on Render

1. Sign in to [Render](https://dashboard.render.com/) with GitHub.
2. Either:
   - **Blueprint:** New + → Blueprint → select this repository (Render reads `render.yaml`), or
   - **Manual:** New + → Web Service with **Root Directory `backend`**, build `npm install`, start `npm start`.
3. Set `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and optionally `ELEVENLABS_API_KEY` (plus SMTP values for reset emails).
4. Health check path: `/health`.
5. Point the frontend at the deployed API with `VITE_API_URL=https://<your-service>.onrender.com/api`.

See `VERCEL_DEPLOYMENT.md` for frontend deployment notes and `GEMINI_SETUP.md` for Gemini API key setup.

---

## 🎨 Icon Credits

Some UI icons are free-tier graphics from [Icons8](https://icons8.com), which requires a link back:

- <a target="_blank" href="https://icons8.com/icon/WYpPi3GnBGeU/qr-code">QR Code</a> icon by <a target="_blank" href="https://icons8.com">Icons8</a>
- <a target="_blank" href="https://icons8.com/icon/tjuIMOXXe1mT/youtube-live">Live</a> icon by <a target="_blank" href="https://icons8.com">Icons8</a>
- <a target="_blank" href="https://icons8.com/icon/42216/ask-question">Ask Question</a> icon by <a target="_blank" href="https://icons8.com">Icons8</a>
- <a target="_blank" href="https://icons8.com/icon/f3QlyaoUK24m/advice">Advice</a> icon by <a target="_blank" href="https://icons8.com">Icons8</a>

---

## 📄 License

Released under the MIT License.

## 🔗 Links

- **GitHub Repository:** [https://github.com/Chigybillionz/novhack](https://github.com/Chigybillionz/novhack)
- **Author:** Okorie Chigozie ([Chigybillionz](https://github.com/Chigybillionz))

---

**Version:** 1.0.0 • Built for TCC'26
