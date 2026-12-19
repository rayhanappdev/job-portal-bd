/** Top navigation with auth-aware actions and theme toggle. */
import { auth } from '../services/authService.js';
import { storage } from '../utils/storage.js';
import { esc, initials } from '../utils/format.js';
import { icon } from './icons.js';

export function navbar(active = '') {
  const user = auth.user();
  const link = (hash, label, key) =>
    `<a href="${hash}" class="${active === key ? 'active' : ''}">${label}</a>`;
  const theme = document.documentElement.dataset.theme;
  return `
  <header class="topbar"><div class="container nav">
    <a class="logo" href="#/"><span class="logo-mark">C</span>Chakri<span>BD</span></a>
    <nav class="nav-links">
      ${link('#/', 'Home', 'home')}${link('#/jobs', 'Find Jobs', 'jobs')}${link('#/companies', 'Companies', 'companies')}
      ${user && user.role === 'employer' ? link('#/employer', 'Employer Dashboard', 'employer') : ''}
      ${user && user.role === 'candidate' ? link('#/candidate', 'My Dashboard', 'candidate') : ''}
      ${user && user.role === 'admin' ? link('#/admin', 'Admin Console', 'admin') : ''}
    </nav>
    <div class="nav-actions">
      <button class="icon-btn" id="theme-toggle" aria-label="Toggle dark mode">${icon(theme === 'dark' ? 'sun' : 'moon', 19)}</button>
      ${user ? `
        <a href="${auth.dashboardPath()}" title="${esc(user.name)} (${esc(user.role)})"><span class="avatar">${initials(user.name)}</span></a>
        <button class="btn btn-outline btn-sm" id="logout-btn">Log out</button>`
      : `<a class="btn btn-outline btn-sm" href="#/login">Log in</a>
         <a class="btn btn-primary btn-sm" href="#/register">Register</a>`}
    </div>
  </div></header>`;
}
export function bindNavbar() {
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    storage.setTheme(next);
    toggle.innerHTML = icon(next === 'dark' ? 'sun' : 'moon', 19);
  });
  const logout = document.getElementById('logout-btn');
  if (logout) logout.addEventListener('click', () => {
    auth.logout();
    location.hash = '#/';
    location.reload();
  });
}
