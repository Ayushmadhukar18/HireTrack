import axios from 'axios';

export const TOKEN_KEY = 'hiretrack-token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Error with a user-facing message and optional `{ field, message }[]` details from the API. */
export class ApiRequestError extends Error {
  constructor(message, { status, details } = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.details = details ?? [];
  }
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);

    const status = error.response?.status;
    const body = error.response?.data?.error;
    let message = body?.message;
    if (!message) {
      message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond'
          : 'Cannot reach the server. Is the API running?';
    }

    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      // Token expired or revoked: let AuthContext sign the user out.
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(new ApiRequestError(message, { status, details: body?.details }));
  },
);
