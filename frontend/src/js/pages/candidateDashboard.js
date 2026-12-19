/** Candidate dashboard: stats, applications, saved jobs, profile. */
import { api } from '../services/api.js';
import { auth } from '../services/authService.js';
import { esc, formatDate, salaryRange } from '../utils/format.js';
import { loading, emptyState, errorState } from '../components/states.js';
import { statusBadge, jobCard } from '../components/jobCard.js';
import { statCard, hBarChart } from '../components/charts.js';
import { toast } from '../components/toast.js';
import { storage } from '../utils/storage.js';

export async function candidateDashboardPage(root) {
  if (!auth.hasRole('candidate')) { location.hash = '#/login'; return; }
  const user = auth.user();
  let tab = 'applications';
  root.innerHTML = `<div class="container section">${loading()}</div>`;
  try {
    const [stats, applications, saved] = await Promise.all([
      api.get('/api/stats/candidate').then((r) => r.data),
      api.get('/api/applications/mine').then((r) => r.data),
      api.get('/api/saved').then((r) => r.data),
    ]);
    function render() {
      root.innerHTML = `
      <div class="container">
        <div class="dash-head">
          <div><span class="eyebrow">Candidate dashboard</span>
            <h1 style="font-size:30px">Assalamu Alaikum, ${esc(user.name)}</h1>
            <p class="muted">${esc(user.headline || 'Add a headline to your profile')} · ${esc(user.location || '')}</p></div>
          <a class="btn btn-primary" href="#/jobs">Find more jobs</a>
        </div>
        <div class="stat-grid">
          ${statCard(stats.applications, 'Total applications')}
          ${statCard(stats.byStatus.shortlisted || 0, 'Shortlisted')}
          ${statCard(stats.byStatus.interview || 0, 'Interview calls')}
          ${statCard(stats.savedJobs, 'Saved jobs')}
        </div>
        <div class="tabs">
          ${[['applications', 'My applications'], ['saved', 'Saved jobs'], ['profile', 'My profile']]
            .map(([key, label]) => `<button class="tab ${tab === key ? 'active' : ''}" data-tab="${key}">${label}</button>`).join('')}
        </div>
        <div id="tab-body"></div>
        <div class="chart-card" style="margin:26px 0 10px">
          <h3 style="margin-bottom:16px">Applications by status</h3>
          ${hBarChart(stats.byStatus)}
        </div>
      </div>`;
      root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
      renderTab();
    }
    function renderTab() {
      const body = document.getElementById('tab-body');
      if (tab === 'applications') {
        body.innerHTML = applications.length ? `
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Job</th><th>Company</th><th>Applied</th><th>Expected salary</th><th>Status</th><th></th></tr></thead>
            <tbody>${applications.map((a) => `
              <tr>
                <td><a href="#/jobs/${a.job.id}"><strong>${esc(a.job.title)}</strong></a><br/>
                    <span class="muted small">${esc(a.job.location)} · ${salaryRange(a.job)}</span></td>
                <td>${esc(a.job.company ? a.job.company.name : '')}</td>
                <td>${formatDate(a.appliedAt)}</td>
                <td>${a.expectedSalary ? '৳' + a.expectedSalary.toLocaleString('en-IN') : '—'}</td>
                <td>${statusBadge(a.status)}</td>
                <td>${a.status !== 'withdrawn' && a.status !== 'selected'
                  ? `<button class="btn btn-outline btn-sm" data-withdraw="${a.id}">Withdraw</button>` : ''}</td>
              </tr>`).join('')}</tbody></table></div>`
          : emptyState('No applications yet', 'Browse jobs and submit your first application today.',
              '<a class="btn btn-primary" href="#/jobs">Browse jobs</a>');
        body.querySelectorAll('[data-withdraw]').forEach((b) => b.addEventListener('click', async () => {
          try {
            await api.delete(`/api/applications/${b.dataset.withdraw}`);
            toast('Application withdrawn');
            candidateDashboardPage(root);
          } catch (err) { toast(err.message, 'error'); }
        }));
      } else if (tab === 'saved') {
        body.innerHTML = saved.length
          ? `<div class="grid grid-3">${saved.map((s) => jobCard(s.job)).join('')}</div>
             <p class="muted small" style="margin-top:14px">Open a saved job to apply, or remove it from the job page.</p>`
          : emptyState('No saved jobs', 'Tap "Save job" on any job page and it will appear here.',
              '<a class="btn btn-primary" href="#/jobs">Explore jobs</a>');
      } else {
        body.innerHTML = `
        <div class="card" style="max-width:720px">
          <h3 style="margin-bottom:18px">Profile information</h3>
          <form id="profile-form">
            <div class="form-row">
              <div class="field"><label>Full name</label><input class="input" name="name" value="${esc(user.name)}" /></div>
              <div class="field"><label>Mobile number</label><input class="input" name="phone" value="${esc(user.phone || '')}" placeholder="+8801XXXXXXXXX" /></div>
            </div>
            <div class="field"><label>Professional headline</label>
              <input class="input" name="headline" value="${esc(user.headline || '')}" placeholder="e.g. Frontend Developer (React, JavaScript)" /></div>
            <div class="form-row">
              <div class="field"><label>Location</label>
                <select class="input" name="location">
                  ${['Dhaka', 'Chattogram', 'Khulna', 'Sylhet', 'Rajshahi', 'Barishal', 'Rangpur']
                    .map((l) => `<option ${user.location === l ? 'selected' : ''}>${l}</option>`).join('')}
                </select></div>
              <div class="field"><label>Skills (comma separated)</label>
                <input class="input" name="skills" value="${esc((user.skills || []).join(', '))}" placeholder="JavaScript, React, Node.js" /></div>
            </div>
            <p class="muted small">Email: ${esc(user.email)} · Member since ${formatDate(user.createdAt)}</p>
            <button class="btn btn-primary" type="submit" style="margin-top:16px">Save profile</button>
          </form>
        </div>`;
        document.getElementById('profile-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.target).entries());
          data.skills = data.skills.split(',').map((s) => s.trim()).filter(Boolean);
          try {
            const { data: updated } = await api.put('/api/auth/profile', data);
            storage.updateUser(updated);
            toast('Profile updated successfully');
            candidateDashboardPage(root);
          } catch (err) { toast(err.message, 'error'); }
        });
      }
    }
    render();
  } catch (err) { root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`; }
}
