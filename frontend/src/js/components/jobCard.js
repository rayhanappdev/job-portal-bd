/** Reusable job listing card. */
import { esc, salaryRange, timeAgo, daysLeft, titleCase, initials } from '../utils/format.js';
import { icon } from './icons.js';

export const statusBadge = (status) => {
  const map = {
    applied: 'badge-blue', shortlisted: 'badge-amber', interview: 'badge',
    selected: 'badge-green', rejected: 'badge-red', withdrawn: 'badge-grey',
    published: 'badge-green', draft: 'badge-grey', closed: 'badge-red',
    active: 'badge-green', suspended: 'badge-red',
  };
  return `<span class="badge ${map[status] || 'badge-grey'}">${esc(titleCase(status))}</span>`;
};

export function jobCard(job) {
  const c = job.company || {};
  return `
  <article class="card hover job-card">
    <div class="job-card-top">
      <span class="company-logo" style="background:${esc(c.logoColor || '#0f766e')}">${initials(c.name)}</span>
      <div style="min-width:0">
        <h3><a href="#/jobs/${job.id}" style="color:var(--text)">${esc(job.title)}</a></h3>
        <p class="muted small">${esc(c.name || '')}${c.verified ? ' · Verified employer' : ''}</p>
      </div>
      ${job.featured ? '<span class="badge badge-amber" style="margin-left:auto">Featured</span>' : ''}
    </div>
    <div class="job-meta">
      <span>${icon('pin', 15)} ${esc(job.location)}</span>
      <span>${icon('briefcase', 15)} ${esc(titleCase(job.type))}</span>
      <span>${icon('clock', 15)} ${timeAgo(job.postedAt)}</span>
      <span>${icon('users', 15)} ${job.vacancies} vacancy</span>
    </div>
    <div>${(job.skills || []).slice(0, 4).map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    <div class="job-foot">
      <span class="salary">${salaryRange(job)}<span class="muted small"> /month</span></span>
      <span class="small muted">${daysLeft(job.deadline)}</span>
    </div>
    <a class="btn btn-outline btn-sm" href="#/jobs/${job.id}">View details &amp; apply</a>
  </article>`;
}
