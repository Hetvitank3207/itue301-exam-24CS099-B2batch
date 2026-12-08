import axios from 'axios';

function resolveBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}

const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

export function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export default apiClient;
