import axios from 'axios';

// =================================================
// update backend url
// PASTE YOUR DEPLOYED BACKEND URL HERE
// Example format: https://your-backend.vercel.app
// =================================================
const DEPLOYED_BACKEND_URL = 'https://server-seven-zeta-85.vercel.app';

function resolveApiBaseUrl() {
  const isLocalBrowser =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const envUrl = import.meta.env.VITE_API_BASE_URL;

  if (isLocalBrowser) {
    if (envUrl && envUrl.trim()) {
      const clean = envUrl.trim().replace(/\/+$/, '');
      return clean.endsWith('/api') ? clean : `${clean}/api`;
    }
    return 'http://localhost:5000/api';
  }

  // On deployed hosts, ignore any accidentally baked-in localhost VITE_API_BASE_URL
  if (envUrl && envUrl.trim() && !/localhost|127\.0\.0\.1/i.test(envUrl)) {
    const clean = envUrl.trim().replace(/\/+$/, '');
    return clean.endsWith('/api') ? clean : `${clean}/api`;
  }

  if (DEPLOYED_BACKEND_URL && DEPLOYED_BACKEND_URL.trim()) {
    const clean = DEPLOYED_BACKEND_URL.trim().replace(/\/+$/, '');
    return clean.endsWith('/api') ? clean : `${clean}/api`;
  }

  return 'http://localhost:5000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

export function getStoredToken() {
  return localStorage.getItem('hi_token') || sessionStorage.getItem('hi_token') || '';
}

export function clearStoredAuth() {
  localStorage.removeItem('hi_token');
  sessionStorage.removeItem('hi_token');
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      clearStoredAuth();
    }
    return Promise.reject(error);
  }
);

/**
 * Downloads a protected file asset (PDF, resume, note, etc.) using authenticated Axios blob request
 * so private documents are never exposed via public static URLs.
 */
export async function downloadProtectedFile(fileId, fallbackFilename = 'document') {
  const response = await api.get(`/files/download/${fileId}`, {
    responseType: 'blob',
  });
  const disposition = response.headers['content-disposition'] || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || fallbackFilename;

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function getPublicFileUrl(fileId) {
  if (!fileId) return '';
  return `${API_BASE_URL}/files/public/${fileId}`;
}

export default api;
