const configuredApiUrl = import.meta.env.VITE_BACKEND_URL?.trim();
const apiUrl = configuredApiUrl || (
  import.meta.env.DEV ? 'http://localhost:5000/api' : undefined
);

if (!apiUrl) {
  throw new Error(
    'VITE_BACKEND_URL is required for production builds. Set it to the backend API URL ending in /api.'
  );
}

export const API_URL = apiUrl.replace(/\/+$/, '');
