import axios from 'axios';

let inMemoryAccessToken = '';

export function setApiAccessToken(token) {
  inMemoryAccessToken = token || '';
}

export function getApiAccessToken() {
  return inMemoryAccessToken;
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}
