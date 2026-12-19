/** Company directory + company profile pages. */
import { api } from '../services/api.js';
import { esc, initials } from '../utils/format.js';
import { companyCard } from '../components/companyCard.js';
import { jobCard } from '../components/jobCard.js';
import { loading, emptyState, errorState } from '../components/states.js';
import { icon } from '../components/icons.js';

export async function companiesPage(root) {
  root.innerHTML = `<div class="container section">${loading()}</div>`;
  try {
    const { data } = await api.companies({ limit: 50 });
    root.innerHTML = `
    <div class="container section">
      <span class="eyebrow">Employers</span>
      <h1 style="font-size:34px;margin:6px 0 10px">Companies hiring in Bangladesh</h1>
      <p class="muted" style="max-width:640px">Explore verified employers across technology, banking,
         development, garments, pharmaceuticals and education.</p>
      <div class="toolbar" style="margin-top:24px">
        <input class="input" id="company-search" placeholder="Search companies by name or industry" />
      </div>
      <div id="company-results" class="grid grid-3">${data.map(companyCard).join('')}</div>
    </div>`;
    document.getElementById('company-search').addEventListener('input', async (e) => {
      const { data: results } = await api.companies({ q: e.target.value.trim(), limit: 50 });
      document.getElementById('company-results').innerHTML = results.length
        ? results.map(companyCard).join('')
        : emptyState('No companies found', 'Try a different company name or industry.');
    });
  } catch (err) { root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`; }
}

export async function companyDetailPage(root, id) {
  root.innerHTML = `<div class="container section">${loading()}</div>`;
  try {
    const [company, jobs] = await Promise.all([api.company(id), api.companyJobs(id)]);
    root.innerHTML = `
    <div class="container section">
      <img class="detail-cover" src="${esc(company.cover)}" alt="${esc(company.name)}" onerror="this.style.display='none'" />
      <div class="card" style="margin-top:20px">
        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
          <span class="company-logo" style="background:${esc(company.logoColor)};width:64px;height:64px;font-size:24px">${initials(company.name)}</span>
          <div style="flex:1;min-width:220px">
            <h1 style="font-size:30px">${esc(company.name)} ${company.verified ? '<span class="badge badge-green">Verified</span>' : ''}</h1>
            <p class="muted">${esc(company.industry)} · ${esc(company.location)}</p>
          </div>
          ${company.website ? `<a class="btn btn-outline" href="${esc(company.website)}" target="_blank" rel="noopener">Visit website</a>` : ''}
        </div>
        <p class="muted" style="margin-top:18px">${esc(company.description)}</p>
        <div class="job-meta" style="margin-top:16px">
          <span>${icon('building', 15)} Founded ${company.founded}</span>
          <span>${icon('users', 15)} ${esc(company.size)} employees</span>
          <span>${icon('briefcase', 15)} ${company.openJobs} open jobs</span>
          <span>${icon('pin', 15)} ${esc(company.location)}, Bangladesh</span>
        </div>
      </div>
      <h2 style="margin:36px 0 18px">Open positions at ${esc(company.name)}</h2>
      ${jobs.length ? `<div class="grid grid-3">${jobs.map(jobCard).join('')}</div>`
        : emptyState('No open positions', 'This company has no published jobs right now. Check back soon.',
            '<a class="btn btn-primary" href="#/jobs">Browse all jobs</a>')}
    </div>`;
  } catch (err) { root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`; }
}
