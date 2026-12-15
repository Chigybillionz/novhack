# Gemini API setup

The app calls Gemini through the backend; the API key must never be exposed in
frontend code or a `VITE_*` variable. The backend reads `GEMINI_API_KEY` from
its environment and handles voice analysis and coach requests.

## Local development

1. Set `GEMINI_API_KEY` in `backend/.env` (see `backend/.env.example`).
2. In one terminal, run `cd backend` and then `npm run dev`.
3. In another terminal, run `cd frontend` and then `npm run dev`. The frontend
   defaults to `http://localhost:5000/api`; set `VITE_BACKEND_URL` only when
   using a different backend URL.

## Production

- Set `GEMINI_API_KEY` in the backend host's environment variables.
- Set `VITE_BACKEND_URL` in the frontend build environment to the backend API
  URL ending in `/api`.
- Never set `VITE_GEMINI_API_KEY`: Vite variables are included in browser
  bundles and are not secret.

The existing frontend client in `frontend/src/services/geminiService.js` sends
requests to the backend's `/api/ai/analyze-voice` and `/api/ai/coach` routes.
No Gemini SDK or API key is needed in the frontend.
