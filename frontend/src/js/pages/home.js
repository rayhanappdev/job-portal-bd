/** Home page: hero search, categories, featured jobs, top companies. */
import { api } from '../services/api.js';
import { esc } from '../utils/format.js';
import { icon } from '../components/icons.js';
import { jobCard } from '../components/jobCard.js';
import { companyCard } from '../components/companyCard.js';
import { loading, errorState } from '../components/states.js';

export async function homePage(root) {
  root.innerHTML = loading();
  try {
    const [overview, featured, companies] = await Promise.all([
      api.overview(), api.featuredJobs(), api.companies({ limit: 6 }),
    ]);
    root.innerHTML = `
    <section class="hero">
      <img class="hero-bg" src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1800&q=80" alt="Professionals working together in a modern office" />
      <div class="container hero-inner">
        <span class="eyebrow" style="color:#5eead4">Bangladesh job portal</span>
        <h1>Find the job that moves your career forward</h1>
        <p>Search verified openings from top Bangladeshi employers — IT, banking, NGO,
           garments, pharma, sales and more, from Dhaka to Chattogram.</p>
        <form class="search-bar" id="hero-search">
          <input name="q" placeholder="Job title, skill or company — e.g. Flutter developer" aria-label="Search jobs" />
          <select name="location" aria-label="Location">
            <option value="">All locations</option>
            ${overview.locations.map((l) => `<option>${esc(l.name)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" type="submit">${icon('search', 18)} Search jobs</button>
        </form>
        <div class="popular-tags">Popular:
          <a href="#/jobs?q=developer">Developer</a><a href="#/jobs?category=bank">Bank jobs</a>
          <a href="#/jobs?type=remote">Remote</a><a href="#/jobs?q=flutter">Flutter</a>
          <a href="#/jobs?category=ngo">NGO</a>
        </div>
        <div class="hero-stats">
          <div><strong>${overview.totalJobs}+</strong><span>Live jobs</span></div>
          <div><strong>${overview.totalCompanies}+</strong><span>Companies hiring</span></div>
          <div><strong>${overview.totalApplications}+</strong><span>Applications sent</span></div>
          <div><strong>8</strong><span>Job categories</span></div>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head"><div>
        <span class="eyebrow">Browse by category</span><h2>Explore jobs by industry</h2></div>
        <a class="btn btn-outline" href="#/jobs">View all jobs</a></div>
      <div class="grid grid-4">
        ${overview.categories.map((c) => `
          <a class="card hover category-card" href="#/jobs?category=${c.id}">
            <span class="category-icon">${icon(c.icon, 25)}</span>
            <h3>${esc(c.name)}</h3>
            <p class="muted small">${esc(c.description)}</p>
            <p style="margin-top:10px"><span class="badge">${c.jobs} open jobs</span></p>
          </a>`).join('')}
      </div>
    </section>

    <section class="section container" style="padding-top:0">
      <div class="section-head"><div>
        <span class="eyebrow">Hand-picked for you</span><h2>Featured jobs</h2></div>
        <a class="btn btn-outline" href="#/jobs?featured=true">All featured jobs</a></div>
      <div class="grid grid-3">${featured.map(jobCard).join('')}</div>
    </section>

    <section class="section container" style="padding-top:0">
      <div class="section-head"><div>
        <span class="eyebrow">Employers</span><h2>Top companies hiring now</h2></div>
        <a class="btn btn-outline" href="#/companies">All companies</a></div>
      <div class="grid grid-3">${companies.data.map(companyCard).join('')}</div>
    </section>

    <section class="section container" style="padding-top:0">
      <div class="section-head"><div>
        <span class="eyebrow">How it works</span><h2>Get hired in three simple steps</h2></div></div>
      <div class="steps">
        <div class="card"><span class="step-num">1</span><h3>Create your free account</h3>
          <p class="muted">Register as a candidate, add your headline, skills and location so employers can find you.</p></div>
        <div class="card"><span class="step-num">2</span><h3>Search &amp; apply</h3>
          <p class="muted">Filter by category, location, job type and salary. Apply with a short cover letter in one minute.</p></div>
        <div class="card"><span class="step-num">3</span><h3>Track your applications</h3>
          <p class="muted">See when you are shortlisted or called for an interview, right from your dashboard.</p></div>
      </div>
      <div class="cta-band" style="margin-top:36px">
        <div><h2>Are you an employer?</h2>
          <p style="color:#d7f3ee;margin-top:8px">Post jobs, review applicants and shortlist candidates from one dashboard.</p></div>
        <a class="btn btn-accent" href="#/register">Post a job — it's free</a>
      </div>
    </section>`;
    document.getElementById('hero-search').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      const params = new URLSearchParams(Object.entries(data).filter(([, v]) => v));
      location.hash = `#/jobs?${params}`;
    });
  } catch (err) { root.innerHTML = `<div class="container section">${errorState(err.message)}</div>`; }
}
