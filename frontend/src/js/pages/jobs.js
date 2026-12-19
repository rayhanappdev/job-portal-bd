/** Job listing page with filters, sorting and pagination. */
import { api } from '../services/api.js';
import { esc } from '../utils/format.js';
import { jobCard } from '../components/jobCard.js';
import { loading, emptyState, errorState } from '../components/states.js';

export async function jobsPage(root, query = {}) {
  const state = { q: '', category: '', location: '', type: '', sort: 'newest', page: 1, limit: 9, ...query };
  root.innerHTML = `<div class="container section">${loading()}</div>`;
  let categories = [];
  try { categories = await api.categories(); } catch { /* filters still usable */ }

  async function render() {
    root.innerHTML = `
    <div class="container section">
      <span class="eyebrow">Job search</span>
      <h1 style="font-size:34px;margin:6px 0 24px">Find your next job in Bangladesh</h1>
      <div class="listing-layout">
        <aside class="card filters">
          <h3>Filters</h3>
          <div class="field"><label>Keyword</label>
            <input class="input" id="f-q" value="${esc(state.q)}" placeholder="Title, skill, company" /></div>
          <div class="field"><label>Category</label>
            <select class="input" id="f-category"><option value="">All categories</option>
              ${categories.map((c) => `<option value="${c.id}" ${state.category === c.id ? 'selected' : ''}>${esc(c.name)} (${c.jobs})</option>`).join('')}
            </select></div>
          <div class="field"><label>Location</label>
            <select class="input" id="f-location"><option value="">All locations</option>
              ${['Dhaka', 'Chattogram', 'Khulna', 'Sylhet', 'Rajshahi', 'Barishal', 'Rangpur', 'Remote']
                .map((l) => `<option ${state.location === l ? 'selected' : ''}>${l}</option>`).join('')}
            </select></div>
          <div class="field"><label>Job type</label>
            <select class="input" id="f-type"><option value="">All types</option>
              ${[['full-time', 'Full-time'], ['part-time', 'Part-time'], ['remote', 'Remote'], ['internship', 'Internship'], ['contract', 'Contract']]
                .map(([v, l]) => `<option value="${v}" ${state.type === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select></div>
          <div class="field"><label>Minimum salary (BDT)</label>
            <select class="input" id="f-salary"><option value="">Any salary</option>
              ${[30000, 50000, 80000, 100000].map((s) => `<option value="${s}" ${String(state.minSalary) === String(s) ? 'selected' : ''}>৳${s.toLocaleString()}+</option>`).join('')}
            </select></div>
          <button class="btn btn-primary btn-block" id="apply-filters">Apply filters</button>
          <button class="btn btn-outline btn-block" id="clear-filters" style="margin-top:10px">Clear all</button>
        </aside>
        <div>
          <div class="toolbar">
            <span class="muted" id="result-count" style="align-self:center">Loading jobs…</span>
            <span style="flex:1"></span>
            <select class="input" id="sort-select" style="flex:0 1 220px" aria-label="Sort jobs">
              ${[['newest', 'Newest first'], ['salary-high', 'Salary: high to low'], ['salary-low', 'Salary: low to high'], ['deadline', 'Deadline soonest']]
                .map(([v, l]) => `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div id="job-results">${loading()}</div>
          <div class="pagination" id="pagination"></div>
        </div>
      </div>
    </div>`;
    bind();
    await load();
  }
  async function load() {
    const results = document.getElementById('job-results');
    try {
      const { data, pagination } = await api.jobs(state);
      document.getElementById('result-count').textContent =
        `${pagination.total} job${pagination.total === 1 ? '' : 's'} found`;
      results.innerHTML = data.length
        ? `<div class="grid grid-2">${data.map(jobCard).join('')}</div>`
        : emptyState('No jobs match your filters', 'Try a different keyword, category or location.',
            '<a class="btn btn-primary" href="#/jobs">Browse all jobs</a>');
      const pager = document.getElementById('pagination');
      pager.innerHTML = pagination.totalPages > 1
        ? Array.from({ length: pagination.totalPages }, (_, i) =>
            `<button data-page="${i + 1}" class="${pagination.page === i + 1 ? 'active' : ''}">${i + 1}</button>`).join('')
        : '';
      pager.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        state.page = Number(b.dataset.page); load(); window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    } catch (err) { results.innerHTML = errorState(err.message); }
  }
  function bind() {
    document.getElementById('apply-filters').addEventListener('click', () => {
      state.q = document.getElementById('f-q').value.trim();
      state.category = document.getElementById('f-category').value;
      state.location = document.getElementById('f-location').value;
      state.type = document.getElementById('f-type').value;
      state.minSalary = document.getElementById('f-salary').value;
      state.page = 1; load();
    });
    document.getElementById('clear-filters').addEventListener('click', () => { location.hash = '#/jobs'; render(); });
    document.getElementById('sort-select').addEventListener('change', (e) => {
      state.sort = e.target.value; state.page = 1; load();
    });
    document.getElementById('f-q').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('apply-filters').click();
    });
  }
  await render();
}
