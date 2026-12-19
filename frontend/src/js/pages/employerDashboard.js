/** Employer dashboard: post jobs, manage listings, review applicants. */
import { api } from '../services/api.js';
import { auth } from '../services/authService.js';
import { esc, formatDate, titleCase } from '../utils/format.js';
import { loading, emptyState, errorState } from '../components/states.js';
import { statusBadge } from '../components/jobCard.js';
import { statCard, hBarChart } from '../components/charts.js';
import { toast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';
import { icon } from '../components/icons.js';

const CATEGORY_OPTIONS = [
  ['it', 'IT & Software'], ['bank', 'Bank & Finance'], ['ngo', 'NGO & Development'],
  ['garments', 'Garments & Textile'], ['pharma', 'Pharma & Healthcare'],
  ['sales', 'Sales & Marketing'], ['education', 'Education'], ['engineering', 'Engineering'],
];
const LOCATIONS = ['Dhaka', 'Chattogram', 'Khulna', 'Sylhet', 'Rajshahi', 'Barishal', 'Rangpur', 'Remote'];

function jobFormHtml(job = {}) {
  const deadline = job.deadline ? job.deadline.slice(0, 10)
    : new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);
  return `
  <form id="job-form">
    <div class="field"><label>Job title *</label>
      <input class="input" name="title" required value="${esc(job.title || '')}" placeholder="e.g. Senior Frontend Developer" /></div>
    <div class="form-row">
      <div class="field"><label>Category *</label><select class="input" name="category">
        ${CATEGORY_OPTIONS.map(([v, l]) => `<option value="${v}" ${job.category === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select></div>
      <div class="field"><label>Job type *</label><select class="input" name="type">
        ${['full-time', 'part-time', 'remote', 'internship', 'contract']
          .map((t) => `<option value="${t}" ${job.type === t ? 'selected' : ''}>${titleCase(t)}</option>`).join('')}
      </select></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Location *</label><select class="input" name="location">
        ${LOCATIONS.map((l) => `<option ${job.location === l ? 'selected' : ''}>${l}</option>`).join('')}
      </select></div>
      <div class="field"><label>Vacancies</label>
        <input class="input" name="vacancies" type="number" min="1" value="${job.vacancies || 1}" /></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Salary min (BDT/month)</label>
        <input class="input" name="salaryMin" type="number" min="0" value="${job.salaryMin || ''}" placeholder="50000" /></div>
      <div class="field"><label>Salary max (BDT/month)</label>
        <input class="input" name="salaryMax" type="number" min="0" value="${job.salaryMax || ''}" placeholder="80000" /></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Experience</label>
        <input class="input" name="experience" value="${esc(job.experience || '')}" placeholder="e.g. 2-4 years" /></div>
      <div class="field"><label>Application deadline</label>
        <input class="input" name="deadline" type="date" value="${deadline}" /></div>
    </div>
    <div class="field"><label>Education</label>
      <input class="input" name="education" value="${esc(job.education || '')}" placeholder="e.g. BSc in CSE" /></div>
    <div class="field"><label>Skills (comma separated)</label>
      <input class="input" name="skills" value="${esc((job.skills || []).join(', '))}" placeholder="React, JavaScript, Git" /></div>
    <div class="field"><label>Job description *</label>
      <textarea class="input" name="description" rows="4" required placeholder="Describe the role, team and what success looks like...">${esc(job.description || '')}</textarea></div>
    <div class="field"><label>Responsibilities (one per line)</label>
      <textarea class="input" name="responsibilities" rows="3">${esc((job.responsibilities || []).join('\n'))}</textarea></div>
    <div class="field"><label>Requirements (one per line)</label>
      <textarea class="input" name="requirements" rows="3">${esc((job.requirements || []).join('\n'))}</textarea></div>
    <p class="form-error" id="job-form-error" hidden></p>
    <button class="btn btn-primary btn-block" type="submit">${job.id ? 'Save changes' : 'Publish job'}</button>
  </form>`;
}

export async function employerDashboardPage(root) {
  if (!auth.hasRole('employer', 'admin')) { location.hash = '#/login'; return; }
  const user = auth.user();
  let tab = 'jobs';
  root.innerHTML = `<div class="container section">${loading()}</div>`;
  try {
    const [stats, jobs, applications] = await Promise.all([
      api.get('/api/stats/employer').then((r) => r.data),
      api.get('/api/jobs/mine').then((r) => r.data),
      api.get('/api/applications/employer').then((r) => r.data),
    ]);
    function render() {
      root.innerHTML = `
      <div class="container">
        <div class="dash-head">
          <div><span class="eyebrow">Employer dashboard</span>
            <h1 style="font-size:30px">${esc(user.company ? user.company.name : user.name)}</h1>
            <p class="muted">Manage job posts and review candidates in one place.</p></div>
          <button class="btn btn-primary" id="post-job-btn">${icon('plus', 17)} Post a new job</button>
        </div>
        <div class="stat-grid">
          ${statCard(stats.totalJobs, 'Total job posts')}
          ${statCard(stats.publishedJobs, 'Published jobs')}
          ${statCard(stats.totalApplications, 'Applications received')}
          ${statCard(stats.totalViews, 'Total job views')}
        </div>
        <div class="tabs">
          ${[['jobs', 'My job posts'], ['applicants', `Applicants (${applications.length})`], ['insights', 'Insights']]
            .map(([key, label]) => `<button class="tab ${tab === key ? 'active' : ''}" data-tab="${key}">${label}</button>`).join('')}
        </div>
        <div id="tab-body"></div>
      </div>`;
      document.getElementById('post-job-btn').addEventListener('click', () => openJobForm());
      root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
      renderTab();
    }
    function openJobForm(job) {
      const { root: modalRoot } = openModal(job ? 'Edit job post' : 'Post a new job', jobFormHtml(job));
      modalRoot.querySelector('#job-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target).entries());
        try {
          if (job && job.id) { await api.put(`/api/jobs/${job.id}`, data); toast('Job post updated'); }
          else { await api.post('/api/jobs', data); toast('Job published successfully'); }
          closeModal();
          employerDashboardPage(root);
        } catch (err) {
          const box = modalRoot.querySelector('#job-form-error');
          box.hidden = false; box.textContent = err.message;
        }
      });
    }
    function renderTab() {
      const body = document.getElementById('tab-body');
      if (tab === 'jobs') {
        body.innerHTML = jobs.length ? `
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Job title</th><th>Location</th><th>Type</th><th>Applicants</th><th>Views</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${jobs.map((j) => `
              <tr>
                <td><a href="#/jobs/${j.id}"><strong>${esc(j.title)}</strong></a></td>
                <td>${esc(j.location)}</td><td>${esc(titleCase(j.type))}</td>
                <td>${j.applicants}</td><td>${j.views}</td><td>${formatDate(j.deadline)}</td>
                <td>${statusBadge(j.status)}</td>
                <td style="white-space:nowrap">
                  <button class="btn btn-outline btn-sm" data-edit="${j.id}">Edit</button>
                  <button class="btn btn-outline btn-sm" data-toggle="${j.id}">${j.status === 'published' ? 'Close' : 'Publish'}</button>
                  <button class="btn btn-danger btn-sm" data-delete="${j.id}">Delete</button>
                </td>
              </tr>`).join('')}</tbody></table></div>`
          : emptyState('No job posts yet', 'Publish your first vacancy and start receiving applications.',
              '<button class="btn btn-primary" id="empty-post">Post a job</button>');
        const emptyPost = document.getElementById('empty-post');
        if (emptyPost) emptyPost.addEventListener('click', () => openJobForm());
        body.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () =>
          openJobForm(jobs.find((j) => j.id === b.dataset.edit))));
        body.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', async () => {
          const job = jobs.find((j) => j.id === b.dataset.toggle);
          try {
            await api.put(`/api/jobs/${job.id}`, { status: job.status === 'published' ? 'closed' : 'published' });
            toast(job.status === 'published' ? 'Job closed' : 'Job published');
            employerDashboardPage(root);
          } catch (err) { toast(err.message, 'error'); }
        }));
        body.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', async () => {
          if (!confirm('Delete this job post and its applications?')) return;
          try { await api.delete(`/api/jobs/${b.dataset.delete}`); toast('Job deleted'); employerDashboardPage(root); }
          catch (err) { toast(err.message, 'error'); }
        }));
      } else if (tab === 'applicants') {
        body.innerHTML = applications.length ? `
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Candidate</th><th>Job</th><th>Applied</th><th>Cover letter</th><th>Status</th><th>Update status</th></tr></thead>
            <tbody>${applications.map((a) => `
              <tr>
                <td><strong>${esc(a.candidate.name)}</strong><br/><span class="muted small">${esc(a.candidate.email)}<br/>${esc(a.candidate.headline || '')}</span></td>
                <td>${esc(a.job.title)}</td>
                <td>${formatDate(a.appliedAt)}</td>
                <td style="max-width:260px"><span class="muted small">${esc(a.coverLetter.slice(0, 140))}${a.coverLetter.length > 140 ? '…' : ''}</span></td>
                <td>${statusBadge(a.status)}</td>
                <td><select class="status-select" data-status-for="${a.id}">
                  ${['applied', 'shortlisted', 'interview', 'selected', 'rejected']
                    .map((s) => `<option value="${s}" ${a.status === s ? 'selected' : ''}>${titleCase(s)}</option>`).join('')}
                </select></td>
              </tr>`).join('')}</tbody></table></div>`
          : emptyState('No applicants yet', 'Applications for your job posts will appear here.');
        body.querySelectorAll('[data-status-for]').forEach((sel) => sel.addEventListener('change', async () => {
          try {
            await api.put(`/api/applications/${sel.dataset.statusFor}/status`, { status: sel.value });
            toast(`Application marked as ${titleCase(sel.value)}`);
            employerDashboardPage(root);
          } catch (err) { toast(err.message, 'error'); }
        }));
      } else {
        body.innerHTML = `
          <div class="grid grid-2">
            <div class="chart-card"><h3 style="margin-bottom:16px">Applications by status</h3>${hBarChart(stats.byStatus)}</div>
            <div class="chart-card"><h3 style="margin-bottom:16px">Hiring tips</h3>
              <ul class="prose" style="padding-left:18px;color:var(--muted)">
                <li>Shortlist within 3 days to keep good candidates engaged.</li>
                <li>Clear salary ranges receive up to 2x more applications.</li>
                <li>Featured jobs appear on the ChakriBD home page.</li>
              </ul></div>
          </div>`;
      }
    }
    render();
  } catch (err) { root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`; }
}
