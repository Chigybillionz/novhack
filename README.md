# Stockpile

A voice-first bookkeeping and credit-ledger platform for informal merchants, market traders, and micro-enterprises.

Built for **TCC'26 — Calabar Build Hackathon (Tech Conference Calabar 2026)**:

- **Repository:** https://github.com/Chigybillionz/novhack
- **Author:** Okorie Chigozie (Chigybillionz)
- **Version:** 1.0.0

**What counts as sprint work:** Stockpile was built before the sprint. The first commit is 2026-11-28. I joined on 2026-12-07, and the organisers confirmed that work from 2026-12-07 counts. Everything below is marked as **existing**, **mine**, or **changed during the sprint** so the two are easy to tell apart.

---

## 👥 Team

| Name                | Role                                                                       |
| ------------------- | -------------------------------------------------------------------------- |
| **Okorie Chigozie** | Sole developer — design, frontend, backend, AI integration, and deployment |

---

## 📱 What the Project Does

Traders in open-air markets cannot stop to type while measuring goods, haggling, or serving a queue. Traditional accounting apps assume a desk, a keyboard, and clean English none of which fit a busy stall.

**Stockpile** lets a merchant record a trade by **speaking it**, then turns those spoken trades into clean books:

- Speech is transcribed and parsed into a structured transaction (type, amount, description, category, credit terms).
- Every sale, expense, repayment, and credit sale is kept in one auditable ledger.
- The merchant can **ask the ledger questions out loud** ("Who owes me money?", "How much did I gain this week?") and get answers grounded in their real data.
- A **netting engine** prevents fake profit: recovering a debt is not new revenue, so repayments are netted against cash outflow instead of inflating sales.
- The result is a trustworthy record a merchant can show a lender, cooperative, or microfinance partner.

The app is mobile-first, works in six languages (English, Nigerian Pidgin, Efik/Ibibio, Yoruba, Igbo, Hausa), and is protected by a trade PIN plus JWT sessions.

---

## 📚 Project History

### 1. Existing before the sprint (2026-11-28 to 2026-12-06)

This was the work I received with the product. It is mine to keep, but it is not part of what the sprint asked me to deliver.

- **Core app:** mobile-first React frontend and Node.js/Express/MongoDB backend, including the trader dashboard, ledger, credit management, and account screens.
- **Core data model:** transactions, debtors, profiles, and the netting engine that keeps debt recovery separate from sales.
- **Security baseline:** trade PIN authorization, hashed passwords, and JWT sessions.
- **Branding and assets:** logo, landing page, trader photos, background images, and a demo video.
- **Project identity:** renamed to Stockpile, with a repository URL, project structure, tech stack, and a first AI-tool section.

### 2. My work during the sprint (from 2026-12-07)

All of this is dated in the commit history. Each item was reviewed, built, or fixed as part of the sprint.

- **2026-12-08 — Erase a wrong entry within 24 hours** (`feat(ledger): erase a wrong entry within 24 hours, drop item tracking`). A merchant can undo a bad record inside a 24-hour window, so mistakes do not stay in the books forever.
- **2026-12-09 — Save a customer's WhatsApp number** (`feat(credit): let merchants save a customer's WhatsApp number for reminders`). Debtors get a saved number for payment reminders.
- **2026-12-09 — Stabilise voice login** (`fix(pulse): make voice start reliable and stop re-asking old accounts for a PIN`). Voice start no longer gets stuck, and old accounts no longer have to re-enter a PIN.
- **2026-12-10 — Bulk erase recent cash sales** (`feat: bulk erase recent cash sales`). A merchant can clear a batch of recent cash sales at once.
- **2026-12-10 — Login and PIN fixes, with tests** (`fix: normalize email during login`, `fix: prevent repeated trade PIN confirmation`, `refactor(payment): remove bank transfer, keep only Stockpile trader P2P`). Login is more reliable, the trade PIN is not re-asked twice, and Payment is Stockpile-to-Stockpile only.
- **2026-12-10 — Retire finance scoring code and harden the voice pipeline.** Dead code was removed, and the voice path was made more reliable.
- **2026-12-11 — Simplify payments to Stockpile-to-Stockpile** (`refactor(payment): remove bank transfer, keep only Stockpile trader P2P`). Only Stockpile trader transfers remain.
- **2026-12-12 — Localize the remaining screens** (`i18n: localize remaining screens and expand translations dictionary`, `Localize AI Coach quick-question buttons and placeholder`, `Localize pulse voice-start screen to all 6 languages and add missing nav_home key`). The six languages now cover the screens that were still in English, plus a missing navigation key.
- **2026-12-13 — Production fixes and cleanup** (`fix: ... resolved production fails`, with several follow-up commits). Remaining production failures are resolved, and the project is tidied before submission.
- **2026-12-13 — Documentation** (`docs: rewrite README for the sprint submission`). This README.

**Sprint work list at a glance** (the items the organisers listed for the sprint):

1. Voice AI Business Coach, so a trader can ask "who owes me money?" by voice or text and get answers from her own ledger.
2. Efik and Calabar localization, and the six-language UI extended to the remaining screens.
3. ElevenLabs speech-to-text on top of a hardened Gemini voice pipeline.
4. WhatsApp debt reminders with saved customer numbers.
5. Corrections: erase a wrong entry within 24 hours, and bulk erase of recent cash sales.
6. Trader Tag payments simplified to Stockpile-to-Stockpile only, with Trade PIN fixes.
7. Login and PIN fixes with tests, production fixes and cleanup.

---

## ✨ Features

### AI & voice

- **🎙️ Voice-first trade recording** — record a trade, get an AI-extracted transaction on a confirmation screen, then confirm or edit before it is saved.
- **🤖 Voice AI Business Coach ("Ask Your Ledger")** — ask questions by voice or text about sales, profit, cash, inventory, and debtors; answers come from the merchant's own MongoDB records. Added during the sprint on 2026-12-08.
- **📊 Weekly / daily / monthly pulse** — an AI-written summary of business performance, with optional spoken audio playback.
- **🌍 Multilingual input and UI** — English, Nigerian Pidgin, Efik/Ibibio, Yoruba, Igbo, and Hausa. Efik and Calabar localization, plus extension to the remaining screens, is sprint work from 2026-12-12.

### Money & ledger

- **⚖️ Audited financial netting engine** — debt recovery is netted against cash outflow, never counted as fresh sales profit.
- **📒 Debt & credit ledger** — credit sales, debtor profiles, repayment logging, credit resolution, and saved WhatsApp numbers for payment reminders. Saved customer numbers are sprint work from 2026-12-09.
- **🐷 Daily savings co-pilot** — recommends a safe amount to set aside from today's realized profit, with "save recommended", "save custom", and "keep in business" choices plus history.
- **📈 Daily profit & loss closing** — daily closing invoice, profit/loss card, and transaction window filtering.
- **🔁 Trader-to-trader transfers** — find a merchant by Trader Tag and send money between Stockpile traders, with automatic debt clearance. Stockpile-to-Stockpile only, with Trade PIN fixes, is sprint work from 2026-12-10 to 2026-12-11.
- **↩️ Corrections** — erase a wrong ledger entry within 24 hours, or bulk-erase recent cash sales. Both are sprint work from 2026-12-08 and 2026-12-10.
- **🔔 Notifications** — in-app notification list, unread badge, and notification settings.

### Accounts, security, and compliance

- **🔐 Authentication** — email signup/login, hashed passwords, JWT sessions, and trade PIN authorization for sensitive actions. Login and PIN fixes are sprint work from 2026-12-10.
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

| Layer          | Technology                                                         |
| -------------- | ------------------------------------------------------------------ |
| Frontend       | React 19, Vite, TailwindCSS, React Router, Lucide icons            |
| Backend        | Node.js (>=20.19.0), Express 5, MongoDB + Mongoose, JWT, bcryptjs  |
| Speech-to-text | ElevenLabs Scribe (`scribe_v2`)                                    |
| Text-to-speech | ElevenLabs Flash v2.5, with Gemini TTS fallback                    |
| Language model | Google Gemini (`gemini-3.6-flash`, fallback `gemini-flash-latest`) |
| Email          | Nodemailer (Gmail app password or custom SMTP)                     |

---

## 🚀 How to Run the Project

### Prerequisites

- Node.js 20.19.0 or newer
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
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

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
VITE_BACKEND_URL=http://localhost:5000/api
```

Run it:

```bash
npm run dev
```

Open `http://localhost:3000`.

### 4. Optional scripts

From the repository root, after installing dependencies in `backend/` and `frontend/`:

```bash
# Lint, test, or build both apps
npm run lint
npm test
npm run build

# MongoDB integration tests (backend only)
cd backend
npm run test:integration
```

Integration tests read only `MONGO_URI_TEST`; use a disposable database whose name ends in `_test`.

App-specific commands are also available. Run each from the repository root:

```bash
# Frontend build, lint, and unit tests
cd frontend
npm run build
npm run lint
npm test
```

```bash
# Backend unit tests
cd backend
npm test
```

### 5. Environment variables reference

**Backend** (`backend/.env`)

| Variable                                                                | Required               | Purpose                                                           |
| ----------------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------- |
| `PORT`                                                                  | No (default `5000`)    | API port                                                          |
| `MONGO_URI`                                                             | Production             | MongoDB connection string                                         |
| `MONGO_URI_TEST`                                                        | Integration tests only | Test MongoDB URI; database name must end in `_test`               |
| `JWT_SECRET`                                                            | Yes                    | Signs session tokens                                              |
| `GEMINI_API_KEY`                                                        | Yes                    | Transaction extraction, coach answers, summaries                  |
| `CORS_ORIGINS`                                                          | Production             | Comma-separated allowed frontend origins; local dev ports are allowed by default |
| `ELEVENLABS_API_KEY`                                                    | Optional               | Scribe speech-to-text and voice playback                          |
| `SMTP_SERVICE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM`                | Optional               | PIN/password reset emails                                         |
| `ELEVENLABS_STT_MODEL` / `ELEVENLABS_TTS_MODEL` / `ELEVENLABS_VOICE_ID` | Optional               | Voice model overrides                                             |
| `GEMINI_MODEL` / `GEMINI_FALLBACK_MODEL` / `GEMINI_TTS_MODEL`           | Optional               | Gemini model overrides                                            |

**Frontend** (`frontend/.env.local`)

| Variable           | Purpose                                                                                |
| ------------------ | -------------------------------------------------------------------------------------- |
| `VITE_BACKEND_URL` | Backend API base URL for production builds (e.g. `https://<service>.onrender.com/api`); local development defaults to `http://localhost:5000/api` |

---

## 🏗️ Project Structure

```text
novhack/
├── .github/
│   └── workflows/ci.yml       # CI: lint, unit tests, and builds
├── backend/
│   ├── package.json
│   ├── scripts/               # Integration-test runner
│   ├── src/
│   │   ├── app.js             # Express app, middleware, routes, and error handlers
│   │   ├── server.js          # Database connection, HTTP listener, and shutdown
│   │   ├── controllers/       # HTTP handlers for auth, ledger, AI, and account features
│   │   ├── middleware/        # JWT authentication
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # API route definitions
│   │   ├── services/          # Business logic and external AI/email integrations
│   │   └── utils/             # Financial engine, logging, and shared helpers
│   ├── tests/                 # Unit and guarded MongoDB integration tests
│   └── .env.example
├── frontend/
│   ├── public/                # Static images and other browser assets
│   ├── src/
│   │   ├── components/ui/     # Shared UI and app layouts
│   │   ├── features/          # auth, coach, credit, landing, ledger, payments,
│   │   │                      # profile, pulse, and savings feature modules
│   │   ├── hooks/             # Shared React hooks
│   │   ├── i18n/languages/    # Language provider and per-language dictionaries
│   │   ├── services/          # API client, session, voice, and notification helpers
│   │   ├── App.jsx            # Route definitions and shared app state
│   │   └── main.jsx           # React entry point
│   ├── .env.example
│   └── vite.config.js
├── docs/                      # Architecture, Gemini setup, and deployment guides
├── package.json               # Root convenience scripts
├── render.yaml                # Render deployment blueprint
└── README.md
```

### Main API routes

| Base path            | Covers                                                                         |
| -------------------- | ------------------------------------------------------------------------------ |
| `/api/welcome-auth`  | Signup, login, trade PIN, profile, forgot PIN/password, deletion               |
| `/api/transactions`  | List/create/delete transactions, financial summary, merchant lookup, transfers |
| `/api/debtors`       | Debtors, credit sales, repayments, reminders, resolution                       |
| `/api/ai`            | Voice analysis, business coach, daily/weekly/monthly summaries                 |
| `/api/savings`       | Today's plan, confirm decision, history, stats                                 |
| `/api/notifications` | Notifications and notification settings                                        |
| `/api/portability`   | Data export check, request, history, download                                  |
| `/health`            | Uptime and DB readiness                                                        |

---

## 🤖 AI Tools

### AI tools used to build the sprint

- **Codebuff (Buffy)** — AI coding agent used as a pair programmer for implementation, debugging, refactoring, and documentation.
- **GitHub Copilot (Copilot SDK in VS Code)** — AI coding assistant used for implementation, debugging, refactoring, and documentation.
- **Google Gemini** — also used during development to test prompts and model responses for transaction extraction and coach answers.

### AI services built into the product

- **Google Gemini** (`gemini-3.6-flash`, fallback `gemini-flash-latest`) — extracts transaction type, amount, description, and category from audio or transcript; answers ledger questions; writes daily/weekly/monthly summaries; provides TTS fallback via `gemini-2.5-flash-preview-tts`.
- **ElevenLabs Scribe** (`scribe_v2`) — primary speech-to-text for trade recordings and spoken coach questions. ElevenLabs support is sprint work on top of the Gemini voice pipeline.
- **ElevenLabs Flash v2.5** (`eleven_flash_v2_5`) — text-to-speech for spoken summaries and coach replies.

**Fallback behavior:** if ElevenLabs is not configured, fails, or returns an empty transcript, the backend sends the raw audio to Gemini so voice logging still works. If Gemini cannot analyze the clip, the API returns the transcript instead of inventing a transaction.

---

## ☁️ Deployment

### Backend on Render

1. Sign in to [Render](https://dashboard.render.com/) with GitHub.
2. Either:
   - **Blueprint:** New + → Blueprint → select this repository (Render reads `render.yaml`), or
   - **Manual:** New + → Web Service with **Root Directory `backend`**, build `npm ci`, start `npm start`.
3. Set `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `CORS_ORIGINS` (your deployed Vercel origin(s) plus `http://localhost:3000` and `http://localhost:5173`). Add `ELEVENLABS_API_KEY` and SMTP values if needed.
4. Health check path: `/health`.
5. Point the frontend at the deployed API with `VITE_BACKEND_URL=https://<your-service>.onrender.com/api`.

See [VERCEL_DEPLOYMENT.md](./docs/VERCEL_DEPLOYMENT.md) for frontend deployment notes and [GEMINI_SETUP.md](./docs/GEMINI_SETUP.md) for Gemini API key setup.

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

---

**Version:** 1.0.0 • Built for TCC'26

## Production hardening

The cleanup adds validated backend startup, allowlisted CORS, rate and payload
limits, centralized error handling, JWT-only user access,
centralized frontend API/session handling, route-level code splitting, on-demand
translations, optimized images, repository documentation, and CI checks.
Commits: `15102b7` (hardening), `a7f5e55` (README commit reference).
