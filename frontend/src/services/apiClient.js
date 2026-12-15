import { API_URL } from '../config';
import { clearSession, read } from './session';

class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', retryAfterSec, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (retryAfterSec !== undefined) this.retryAfterSec = retryAfterSec;
  }
}

/**
 * Central HTTP client for JSON and blob API responses.
 */
const apiClient = async (endpoint, options = {}) => {
  const token = read('token');
  const { responseType, timeoutMs = 30_000, signal, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => controller.abort(signal.reason);
  if (signal?.aborted) {
    abortFromCaller();
  } else {
    signal?.addEventListener('abort', abortFromCaller, { once: true });
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...fetchOptions,
    headers,
    signal: controller.signal,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        clearSession();
        if (window.location.pathname !== '/login') {
          window.location.replace('/login');
        }
      }
      const fallbackMessage =
        response.status === 404
          ? 'This action is not available on the server yet (404). The backend needs to be redeployed.'
          : `API request failed (${response.status})`;
      const error = new ApiError(
        data.error?.message || data.error || data.message || fallbackMessage,
        {
          status: response.status,
          code: data.error?.code || data.code || 'REQUEST_ERROR',
          retryAfterSec: data.retryAfterSec,
        }
      );
      const retryAfterHeader = response.headers?.get?.('retry-after');
      if (retryAfterHeader) error.retryAfterSec = parseInt(retryAfterHeader, 10) || error.retryAfterSec;
      throw error;
    }

    if (responseType === 'blob') {
      return response.blob();
    }

    return response.json().catch(() => ({}));
  } catch (error) {
    if (error.name === 'AbortError' && !signal?.aborted) {
      throw new ApiError('The request timed out. Please try again.', {
        status: 408,
        code: 'REQUEST_TIMEOUT',
        cause: error,
      });
    }

    if (error instanceof ApiError) {
      throw error;
    }

    console.error(`API Error on ${endpoint}:`, error);
    throw new ApiError(error.message || `Unable to reach ${endpoint}`, { cause: error });
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', abortFromCaller);
  }
};

export default apiClient;
