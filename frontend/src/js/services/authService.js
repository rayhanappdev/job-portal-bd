/** Client-side auth state: login, register, logout, role helpers. */
import { api } from './api.js';
import { storage } from '../utils/storage.js';

export const auth = {
  user: () => storage.getUser(),
  isLoggedIn: () => Boolean(storage.getToken() && storage.getUser()),
  hasRole: (...roles) => { const u = storage.getUser(); return Boolean(u && roles.includes(u.role)); },
  dashboardPath: () => {
    const u = storage.getUser();
    if (!u) return '#/login';
    return { candidate: '#/candidate', employer: '#/employer', admin: '#/admin' }[u.role] || '#/';
  },
  async login(email, password) {
    const { data } = await api.post('/api/auth/login', { email, password });
    storage.setSession(data.token, data.user);
    return data.user;
  },
  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload);
    storage.setSession(data.token, data.user);
    return data.user;
  },
  async refresh() {
    if (!auth.isLoggedIn()) return null;
    try {
      const { data } = await api.get('/api/auth/me');
      storage.updateUser(data);
      return data;
    } catch { storage.clearSession(); return null; }
  },
  logout() { storage.clearSession(); },
};
