# Stockpile

A modern, high-fidelity financial intelligence and trading platform tailored for merchants and market traders to manage business operations, record voice-first trades, monitor inventory, reconcile debt, and execute transactions in real time.

## 📱 Overview

**Stockpile** is a full-stack financial platform designed for informal commerce and market merchants. Built with a voice-enabled React frontend and a robust Node.js/Express and MongoDB backend, Stockpile enables traders to record trades hands-free via AI voice recognition, manage debtor ledgers, track audited profit & loss, and manage cash flow with zero friction.

## ✨ Key Features

- **Voice-First Trade Recording** - AI-powered voice recognition via Google Gemini to log income, expenses, and credit sales on the go.
- **Audited Financial Netting Engine** - Accurate financial separation between true sales revenue, credit repayment offsets, and operating expenses.
- **Debtor & Credit Management** - Track customer debts, automated payment reminders, and credit recovery netting.
- **Store Profile Management** - Custom merchant profile, location, business categories, and verification status.
- **Inventory & Restock Alerts** - Real-time alerts for low stock levels, goods valuation, and pricing trends.
- **Audio Pulse & Weekly Summaries** - Synthesized voice audio briefings and weekly business performance digests.
- **Security & Privacy** - Encrypted trade PIN authorization, secure session management, and privacy-shielded wallet cards.
- **Data Portability & Right to Erasure** - Built-in GDPR/NDPR compliant data export and account deletion workflows.

## 🏗️ Project Structure

```
novhack/
├── backend/                           # Node.js + Express + MongoDB API
│   ├── src/
│   │   ├── controllers/               # Route controllers (AI, Transactions, Debtors, Auth, etc.)
│   │   ├── middleware/                # JWT authentication and request validation
│   │   ├── models/                    # Mongoose schemas (User, Transaction, Debtor, Product, etc.)
│   │   ├── routes/                    # API endpoints
│   │   ├── services/                  # Business logic (Gemini AI router, Email, Financial Engine)
│   │   └── utils/                     # Financial calculation and amount extraction utilities
│   ├── tests/                         # Unit and integration test suites
│   ├── package.json                   # Backend dependencies
│   └── .env.example                   # Backend environment configuration
│
├── frontend/                          # React + Vite + TailwindCSS application
│   ├── src/
│   │   ├── components/                # Modular UI components (Dashboard, Ledger, Credit, etc.)
│   │   │   ├── home/                  # Home dashboard, wallet card, quick actions, transaction lists
│   │   │   ├── landing_page/          # High-converting marketing landing pages
│   │   │   ├── pulse/                 # Voice listening, AI analysis, trade PIN verification
│   │   │   └── layout/                # Responsive app shell, sidebar, and navigation
│   │   ├── services/                  # API client services (Transactions, Debtors, Gemini, Auth)
│   │   ├── i18n/                      # Multilingual translations (English, Pidgin, Yoruba, Igbo, Hausa)
│   │   ├── App.jsx                    # Routing and global state management
│   │   └── main.jsx                   # Application entry point
│   ├── public/                        # Static assets, logos, and media
│   ├── package.json                   # Frontend dependencies
│   └── vite.config.js                 # Vite build setup
│
├── README.md                          # Project documentation
└── .gitignore                         # Git exclusion rules
```

## 🛠️ Tech Stack

### Frontend
- **React** `^19.0.0` - Component architecture
- **Vite** - High-performance frontend tooling
- **TailwindCSS** - Responsive modern design system
- **Lucide React** - Icon library
- **React Router DOM** - Client-side routing

### Backend
- **Node.js** & **Express** - REST API framework
- **MongoDB** & **Mongoose** - Document database and object modeling
- **Google Gemini API** - Voice transcription, entity extraction, and financial insights
- **JWT (JSON Web Tokens)** & **Bcrypt** - Secure authentication and password hashing

## 🚀 Getting Started

### Prerequisites
- **Node.js** `>=18.0.0`
- **npm** `>=8.0.0`
- **MongoDB** instance (local or MongoDB Atlas)
- **Google Gemini API Key**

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

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env.local` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_APP_NAME=Stockpile
```

Start the frontend development server:
```bash
npm run dev
```

The application will be running at `http://localhost:5173` (or `http://localhost:3000`).

## 🔐 Security & Architecture

- **Protected Routes**: All financial and ledger endpoints are guarded with Bearer JWT tokens.
- **Trade PIN**: Sensitive actions such as debt settlement and recording trades require Trade PIN confirmation.
- **Financial Integrity**: Debt recovery transactions do not distort revenue figures, ensuring true profit and loss visibility.
- **Environment Isolation**: Live API secrets and database URIs are excluded via `.gitignore`.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Links

- **GitHub Repository:** [https://github.com/Chigybillionz/novhack.git](https://github.com/Chigybillionz/novhack.git)
- **Author:** [Chigybillionz](https://github.com/Chigybillionz)

---

**Last Updated:** November 2026  
**Version:** 1.0.0
