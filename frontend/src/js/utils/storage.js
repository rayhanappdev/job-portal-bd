/** localStorage wrapper for auth session + theme preference. */
const KEYS = { token: 'chakribd_token', user: 'chakribd_user', theme: 'chakribd_theme' };
export const storage = {
  getToken: () => localStorage.getItem(KEYS.token),
  getUser: () => { try { return JSON.parse(localStorage.getItem(KEYS.user)); } catch { return null; } },
  setSession: (token, user) => {
    localStorage.setItem(KEYS.token, token);
    localStorage.setItem(KEYS.user, JSON.stringify(user));
  },
  updateUser: (user) => localStorage.setItem(KEYS.user, JSON.stringify(user)),
  clearSession: () => { localStorage.removeItem(KEYS.token); localStorage.removeItem(KEYS.user); },
  getTheme: () => localStorage.getItem(KEYS.theme) || 'light',
  setTheme: (t) => localStorage.setItem(KEYS.theme, t),
};
