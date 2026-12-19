/** Admin console: separate sidebar layout with stats + management tables. */
import { api } from '../services/api.js';
import { auth } from '../services/authService.js';
import { esc, formatDate, titleCase } from '../utils/format.js';
import { loading, emptyState, errorState } from '../components/states.js';
import { statusBadge } from '../components/jobCard.js';
import { statCard, barChart, hBarChart } from '../components/charts.js';
import { toast } from '../components/toast.js';
import { icon } from '../components/icons.js';

export async function adminDashboardPage(root) {
  if (!auth.hasRole('admin')) { location.hash = '#/login'; return; }
  let section = 'overview';
  root.innerHTML = `<div class="container section">${loading()}</div>`;

  async function render() {
    const nav = [
      ['overview', 'Overview', 'grid'], ['users', 'Users', 'users'],
      ['jobs', 'Jobs', 'briefcase'], ['companies', 'Companies', 'building'],
      ['applications', 'Applications', 'file'],
    ];
    root.innerHTML = `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <h3>Admin Console</h3>
        <p class="muted small">ChakriBD platform management</p>
        <nav class="admin-nav">
          ${nav.map(([key, label, ic]) =>
            `<button data-section="${key}" class="${section === key ? 'active' : ''}">${icon(ic, 18)} ${label}</button>`).join('')}
        </nav>
        <p class="muted small" style="margin-top:28px">Logged in as<br/><strong style="color:#fff">${esc(auth.user().email)}</strong></p>
      </aside>
      <main class="admin-main" id="admin-main">${loading()}</main>
    </div>`;
    root.querySelectorAll('[data-section]').forEach((b) =>
      b.addEventListener('click', () => { section = b.dataset.section; render(); }));
    const main = document.getElementById('admin-main');
    try {
      if (section === 'overview') await renderOverview(main);
      else if (section === 'users') await renderUsers(main);
      else if (section === 'jobs') await renderJobs(main);
      else if (section === 'companies') await renderCompanies(main);
      else await renderApplications(main);
    } catch (err) { main.innerHTML = errorState(err.message); }
  }

  async function renderOverview(main) {
    const s = await api.get('/api/admin/stats').then((r) => r.data);
    main.innerHTML = `
      <h1 style="font-size:28px;margin-bottom:6px">Platform overview</h1>
      <p class="muted" style="margin-bottom:22px">Live numbers across ChakriBD.</p>
      <div class="stat-grid">
        ${statCard(s.totalJobs, 'Published jobs')}${statCard(s.totalCompanies, 'Companies')}
        ${statCard(s.totalUsers, 'Registered users')}${statCard(s.totalApplications, 'Applications')}
      </div>
      <div class="grid grid-2">
        <div class="chart-card"><h3>Applications — last 7 days</h3>${barChart(s.last7Days)}</div>
        <div class="chart-card"><h3 style="margin-bottom:16px">Jobs by category</h3>${hBarChart(s.jobsByCategory)}</div>
        <div class="chart-card"><h3 style="margin-bottom:16px">Users by role</h3>${hBarChart(s.usersByRole)}</div>
        <div class="chart-card"><h3 style="margin-bottom:16px">Applications by status</h3>${hBarChart(s.applicationsByStatus)}</div>
      </div>`;
  }
  async function renderUsers(main) {
    const { data } = await api.get('/api/admin/users', { limit: 50 });
    main.innerHTML = `
      <h1 style="font-size:28px;margin-bottom:20px">Manage users</h1>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Location</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${data.map((u) => `
          <tr><td><strong>${esc(u.name)}</strong></td><td>${esc(u.email)}</td>
            <td><span class="badge">${esc(titleCase(u.role))}</span></td><td>${esc(u.location || '—')}</td>
            <td>${formatDate(u.createdAt)}</td><td>${statusBadge(u.status)}</td>
            <td style="white-space:nowrap">${u.role === 'admin' ? '<span class="muted small">Protected</span>' : `
              <button class="btn btn-outline btn-sm" data-user-status="${u.id}" data-next="${u.status === 'active' ? 'suspended' : 'active'}">
                ${u.status === 'active' ? 'Suspend' : 'Activate'}</button>
              <button class="btn btn-danger btn-sm" data-user-delete="${u.id}">Delete</button>`}
            </td></tr>`).join('')}</tbody></table></div>`;
    main.querySelectorAll('[data-user-status]').forEach((b) => b.addEventListener('click', async () => {
      try {
        await api.put(`/api/admin/users/${b.dataset.userStatus}/status`, { status: b.dataset.next });
        toast(`User ${b.dataset.next === 'suspended' ? 'suspended' : 'activated'}`); render();
      } catch (err) { toast(err.message, 'error'); }
    }));
    main.querySelectorAll('[data-user-delete]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete this user account?')) return;
      try { await api.delete(`/api/admin/users/${b.dataset.userDelete}`); toast('User deleted'); render(); }
      catch (err) { toast(err.message, 'error'); }
    }));
  }
  async function renderJobs(main) {
    const { data } = await api.get('/api/admin/jobs', { limit: 50 });
    main.innerHTML = `
      <h1 style="font-size:28px;margin-bottom:20px">Manage jobs</h1>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Title</th><th>Company</th><th>Category</th><th>Applicants</th><th>Posted</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${data.map((j) => `
          <tr><td><a href="#/jobs/${j.id}"><strong>${esc(j.title)}</strong></a></td>
            <td>${esc(j.company ? j.company.name : '—')}</td><td>${esc(titleCase(j.category))}</td>
            <td>${j.applicants}</td><td>${formatDate(j.postedAt)}</td><td>${statusBadge(j.status)}</td>
            <td><select class="status-select" data-job-status="${j.id}">
              ${['published', 'draft', 'closed'].map((s) =>
                `<option value="${s}" ${j.status === s ? 'selected' : ''}>${titleCase(s)}</option>`).join('')}
            </select></td></tr>`).join('')}</tbody></table></div>`;
    main.querySelectorAll('[data-job-status]').forEach((sel) => sel.addEventListener('change', async () => {
      try {
        await api.put(`/api/admin/jobs/${sel.dataset.jobStatus}/status`, { status: sel.value });
        toast(`Job marked as ${titleCase(sel.value)}`); render();
      } catch (err) { toast(err.message, 'error'); }
    }));
  }
  async function renderCompanies(main) {
    const { data } = await api.get('/api/admin/companies', { limit: 50 });
    main.innerHTML = `
      <h1 style="font-size:28px;margin-bottom:20px">Manage companies</h1>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Open jobs</th><th>Verified</th><th>Actions</th></tr></thead>
        <tbody>${data.map((c) => `
          <tr><td><a href="#/companies/${c.id}"><strong>${esc(c.name)}</strong></a></td>
            <td>${esc(c.industry)}</td><td>${esc(c.location)}</td><td>${c.openJobs}</td>
            <td>${c.verified ? '<span class="badge badge-green">Verified</span>' : '<span class="badge badge-grey">Unverified</span>'}</td>
            <td><button class="btn btn-danger btn-sm" data-company-delete="${c.id}">Delete</button></td></tr>`).join('')}
        </tbody></table></div>`;
    main.querySelectorAll('[data-company-delete]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete this company and all its job posts?')) return;
      try { await api.delete(`/api/admin/companies/${b.dataset.companyDelete}`); toast('Company deleted'); render(); }
      catch (err) { toast(err.message, 'error'); }
    }));
  }
  async function renderApplications(main) {
    const { data } = await api.get('/api/admin/applications', { limit: 50 });
    main.innerHTML = `
      <h1 style="font-size:28px;margin-bottom:20px">All applications</h1>
      ${data.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>Candidate</th><th>Job</th><th>Company</th><th>Applied</th><th>Status</th></tr></thead>
        <tbody>${data.map((a) => `
          <tr><td><strong>${esc(a.candidate.name)}</strong><br/><span class="muted small">${esc(a.candidate.email)}</span></td>
            <td>${esc(a.job.title)}</td><td>${esc(a.job.company ? a.job.company.name : '—')}</td>
            <td>${formatDate(a.appliedAt)}</td><td>${statusBadge(a.status)}</td></tr>`).join('')}
        </tbody></table></div>`
        : emptyState('No applications yet', 'Candidate applications will appear here.')}`;
  }
  await render();
}
