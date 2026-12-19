/** Company card with cover photo and open-job count. */
import { esc, initials } from '../utils/format.js';
import { icon } from './icons.js';

export function companyCard(company) {
  return `
  <article class="card hover company-card">
    <img class="company-cover" src="${esc(company.cover)}" alt="${esc(company.name)} office" loading="lazy"
      onerror="this.src='https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'" />
    <div class="company-body">
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
        <span class="company-logo" style="background:${esc(company.logoColor)}">${initials(company.name)}</span>
        <div>
          <h3><a href="#/companies/${company.id}" style="color:var(--text)">${esc(company.name)}</a></h3>
          <p class="muted small">${esc(company.industry)}${company.verified ? ' · Verified' : ''}</p>
        </div>
      </div>
      <p class="muted small" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(company.description)}</p>
      <div class="job-foot">
        <span class="small muted">${icon('pin', 14)} ${esc(company.location)} · ${esc(company.size)} employees</span>
        <span class="badge">${company.openJobs} open job${company.openJobs === 1 ? '' : 's'}</span>
      </div>
    </div>
  </article>`;
}
