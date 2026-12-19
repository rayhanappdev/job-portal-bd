/** Job detail page with apply + save actions. */
import { api } from '../services/api.js';
import { auth } from '../services/authService.js';
import { esc, salaryRange, formatDate, daysLeft, titleCase, initials } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { loading, errorState } from '../components/states.js';
import { openModal, closeModal } from '../components/modal.js';
import { toast } from '../components/toast.js';
import { jobCard } from '../components/jobCard.js';

export async function jobDetailPage(root, id) {
  root.innerHTML = `<div class="container section">${loading()}</div>`;
  try {
    const job = await api.job(id);
    const related = (await api.jobs({ category: job.category, limit: 4 })).data
      .filter((j) => j.id !== job.id).slice(0, 3);
    const c = job.company || {};
    const user = auth.user();
    root.innerHTML = `
    <div class="container section">
      <p class="small muted" style="margin-bottom:16px"><a href="#/jobs">Jobs</a> / ${esc(titleCase(job.category))} / ${esc(job.title)}</p>
      <div class="detail-layout">
        <article>
          <img class="detail-cover" src="${esc(c.cover || '')}" alt="${esc(c.name)}" onerror="this.style.display='none'" />
          <div class="card" style="margin-top:20px">
            <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
              <span class="company-logo" style="background:${esc(c.logoColor || '#0f766e')};width:64px;height:64px;font-size:24px">${initials(c.name)}</span>
              <div style="flex:1;min-width:220px">
                <h1 style="font-size:30px">${esc(job.title)}</h1>
                <p class="muted"><a href="#/companies/${c.id}">${esc(c.name)}</a>${c.verified ? ' · Verified employer' : ''} · ${esc(c.industry || '')}</p>
              </div>
              ${job.featured ? '<span class="badge badge-amber">Featured</span>' : ''}
            </div>
            <div class="job-meta" style="margin-top:18px">
              <span>${icon('pin', 15)} ${esc(job.location)}</span>
              <span>${icon('briefcase', 15)} ${esc(titleCase(job.type))}</span>
              <span>${icon('users', 15)} ${job.vacancies} vacancies</span>
              <span>${icon('eye', 15)} ${job.views} views</span>
              <span>${icon('file', 15)} ${job.applicants} applicants</span>
            </div>
            <div style="margin-top:14px">${(job.skills || []).map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
            <div class="prose">
              <h3>Job description</h3><p>${esc(job.description)}</p>
              <h3>Responsibilities</h3>
              <ul>${(job.responsibilities || []).map((r) => `<li>${esc(r)}</li>`).join('') || '<li>Details will be shared during the interview.</li>'}</ul>
              <h3>Requirements</h3>
              <ul>${(job.requirements || []).map((r) => `<li>${esc(r)}</li>`).join('') || '<li>Relevant experience preferred.</li>'}</ul>
              <h3>About ${esc(c.name)}</h3><p>${esc(c.description || '')}</p>
            </div>
          </div>
          ${related.length ? `<h2 style="margin:36px 0 18px">Similar jobs</h2>
            <div class="grid grid-3">${related.map(jobCard).join('')}</div>` : ''}
        </article>
        <aside class="card" style="position:sticky;top:90px">
          <p class="muted small">Monthly salary</p>
          <p class="salary" style="font-size:22px">${salaryRange(job)}</p>
          <p class="muted small">${esc(job.salaryNote || '')}</p>
          <ul class="summary-list" style="margin-top:14px">
            <li><span>Experience</span><strong>${esc(job.experience)}</strong></li>
            <li><span>Education</span><strong style="text-align:right">${esc(job.education)}</strong></li>
            <li><span>Job type</span><strong>${esc(titleCase(job.type))}</strong></li>
            <li><span>Location</span><strong>${esc(job.location)}</strong></li>
            <li><span>Posted</span><strong>${formatDate(job.postedAt)}</strong></li>
            <li><span>Deadline</span><strong>${formatDate(job.deadline)}</strong></li>
          </ul>
          <p style="margin:14px 0"><span class="badge badge-amber">${daysLeft(job.deadline)}</span></p>
          ${user && user.role === 'candidate'
            ? `<button class="btn btn-primary btn-block" id="apply-btn">Apply now</button>
               <button class="btn btn-outline btn-block" id="save-btn" style="margin-top:10px">${icon('bookmark', 17)} Save job</button>`
            : user
              ? `<p class="muted small">You are logged in as ${esc(user.role)}. Only candidate accounts can apply.</p>`
              : `<a class="btn btn-primary btn-block" href="#/login">Log in to apply</a>
                 <a class="btn btn-outline btn-block" href="#/register" style="margin-top:10px">Create free account</a>`}
        </aside>
      </div>
    </div>`;
    const saveBtn = document.getElementById('save-btn');
    if (saveBtn) saveBtn.addEventListener('click', async () => {
      try { await api.post(`/api/saved/${job.id}`); toast('Job saved to your dashboard'); }
      catch (err) { toast(err.message, 'error'); }
    });
    const applyBtn = document.getElementById('apply-btn');
    if (applyBtn) applyBtn.addEventListener('click', () => {
      const { root: modalRoot } = openModal(`Apply — ${job.title}`, `
        <form id="apply-form">
          <div class="field"><label>Cover letter *</label>
            <textarea class="input" name="coverLetter" rows="6" required
              placeholder="Introduce yourself and explain why you are a great fit for this role..."></textarea></div>
          <div class="form-row">
            <div class="field"><label>CV file name</label>
              <input class="input" name="resumeName" value="${esc(user.name.replace(/\s+/g, '-'))}-CV.pdf" /></div>
            <div class="field"><label>Expected salary (BDT)</label>
              <input class="input" name="expectedSalary" type="number" min="0" placeholder="e.g. 60000" /></div>
          </div>
          <p class="form-error" id="apply-error" hidden></p>
          <button class="btn btn-primary btn-block" type="submit">Submit application</button>
        </form>`);
      modalRoot.querySelector('#apply-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target).entries());
        try {
          await api.post('/api/applications', { jobId: job.id, ...data });
          closeModal();
          toast('Application submitted successfully. Track it from your dashboard.');
        } catch (err) {
          const box = modalRoot.querySelector('#apply-error');
          box.hidden = false; box.textContent = err.message;
        }
      });
    });
  } catch (err) { root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`; }
}
