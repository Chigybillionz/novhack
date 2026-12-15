import apiClient from './apiClient';

/**
 * Fetches the pulse audio summary for the logged-in user for a period.
 * period: "daily" | "weekly" | "monthly" (defaults to "weekly").
 * Returns { script, audioBase64, mimeType, ttsUsed, stats }.
 * audioBase64 is null when server-side TTS is unavailable — the caller
 * should fall back to the browser's speechSynthesis with `script`.
 */
export const getSummary = (period = "weekly") => {
  return apiClient(`/ai/summary?period=${period}`, { method: "GET" });
};

export const transcribeAndAnalyze = async (
  audioBase64,
  mimeType = "audio/webm",
) => {
  // Use the centralized apiClient which handles auth tokens and API URL
  return apiClient('/ai/analyze-voice', {
    method: 'POST',
    body: JSON.stringify({ audioBase64, mimeType }),
  });
};
export const transcribeVoice = async (audioBase64, mimeType = "audio/webm") => {
  return apiClient('/ai/transcribe-voice', {
    method: 'POST',
    body: JSON.stringify({ audioBase64, mimeType }),
  });
};

export const analyzeTranscript = async (transcript) => {
  return apiClient('/ai/analyze-voice', {
    method: 'POST',
    body: JSON.stringify({ transcript }),
  });
};

/**
 * Fetches live MongoDB financial and debtor snapshot for the AI Business Coach.
 */
export const getCoachSnapshot = async () => {
  return apiClient('/ai/coach', { method: 'GET' });
};

/**
 * Queries the Voice AI Business Coach ("Ask Your Ledger") using voice audio or text.
 */
export const askBusinessCoach = async ({
  question = "",
  audioBase64 = null,
  mimeType = "audio/webm",
  language = null,
}) => {
  return apiClient("/ai/coach", {
    method: "POST",
    body: JSON.stringify({ question, audioBase64, mimeType, language }),
  });
};
