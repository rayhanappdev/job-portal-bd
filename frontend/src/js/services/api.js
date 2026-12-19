/** Fetch wrapper for the ChakriBD REST API with token auth + errors. */
import { storage } from '../utils/storage.js';

async function request(method, path, body) {
  const token = storage.getToken();
  const res = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    const message = (json.error && json.error.message) || `Request failed (${res.status})`;
    if (res.status === 401 && token) storage.clearSession();
    throw new Error(message);
  }
  return json;
}
const qs = (params = {}) => {
  const clean = Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null);
  return clean.length ? '?' + new URLSearchParams(clean).toString() : '';
};

export const api = {
  get: (path, params) => request('GET', path + qs(params)),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
  // Domain shortcuts
  overview: () => api.get('/api/stats/overview').then((r) => r.data),
  categories: () => api.get('/api/categories').then((r) => r.data),
  jobs: (params) => api.get('/api/jobs', params),
  featuredJobs: () => api.get('/api/jobs/featured').then((r) => r.data),
  job: (id) => api.get(`/api/jobs/${id}`).then((r) => r.data),
  companies: (params) => api.get('/api/companies', params),
  company: (id) => api.get(`/api/companies/${id}`).then((r) => r.data),
  companyJobs: (id) => api.get(`/api/companies/${id}/jobs`).then((r) => r.data),
};
