# Architecture

## Folders

- `frontend/src/features/` contains auth, ledger, credit, coach, pulse, savings,
  payments, profile, and landing features.
- `frontend/src/components/ui/`, `hooks/`, `services/`, `i18n/`, and `utils/`
  hold shared UI and client-side infrastructure.
- `backend/src/routes/` maps HTTP paths; `controllers/` handles requests;
  `middleware/` contains authentication guards; `services/` contains
  application logic; `models/` defines MongoDB documents; `utils/` holds shared
  helpers.
- `backend/tests/` contains unit and database integration tests.

## Request flow

The React app routes feature requests through `frontend/src/services/apiClient.js`.
It reads the base URL from `frontend/src/config.js`, attaches the session's
Bearer token, and normalizes API responses and errors. Express is constructed
in `backend/src/app.js`, where security headers, CORS, body limits, health
checks, API routes, 404 handling, and central error handling are configured.
Protected routes verify the token in authentication middleware; controllers
delegate work to services and MongoDB models. `backend/src/server.js` validates
startup configuration, connects to MongoDB, and only then starts listening.

## Data models

- `WelcomeUser`: account credentials and business/profile settings.
- `Transaction`: user financial activity.
- `Debtor`: customer credit balances, repayments, and reminders.
- `SavingsRecord`: savings decisions and history.
- `Notification` and `NotificationSettings`: user notifications and preferences.
- `DataExport` and `DeletionRequest`: portability and account-deletion workflows.

User-owned records are scoped to their authenticated owner in API operations.

## AI integrations

`backend/src/controllers/AIGeminiController.js` coordinates Gemini-powered
voice transaction analysis and coach requests. `backend/src/services/WeeklySummaryService.js`
generates period summaries and Gemini TTS fallback audio. The
`backend/src/services/ElevenLabsService.js` adapter provides speech-to-text and
text-to-speech when configured; voice processing falls back to Gemini where
supported. API keys stay in the backend environment and are never exposed to
the browser.
