/** Hash router: maps #/paths (with query strings) to page functions. */
import { homePage } from './pages/home.js';
import { jobsPage } from './pages/jobs.js';
import { jobDetailPage } from './pages/jobDetail.js';
import { companiesPage, companyDetailPage } from './pages/companies.js';
import { loginPage } from './pages/login.js';
import { registerPage } from './pages/register.js';
import { candidateDashboardPage } from './pages/candidateDashboard.js';
import { employerDashboardPage } from './pages/employerDashboard.js';
import { adminDashboardPage } from './pages/adminDashboard.js';
import { notFoundPage } from './pages/notFound.js';
import { navbar, bindNavbar } from './components/navbar.js';
import { footer } from './components/footer.js';

const routes = [
  { pattern: /^\/?$/, nav: 'home', page: (root) => homePage(root) },
  { pattern: /^\/jobs$/, nav: 'jobs', page: (root, q) => jobsPage(root, q) },
  { pattern: /^\/jobs\/([^/]+)$/, nav: 'jobs', page: (root, q, id) => jobDetailPage(root, id) },
  { pattern: /^\/companies$/, nav: 'companies', page: (root) => companiesPage(root) },
  { pattern: /^\/companies\/([^/]+)$/, nav: 'companies', page: (root, q, id) => companyDetailPage(root, id) },
  { pattern: /^\/login$/, nav: '', page: (root) => loginPage(root), bare: true },
  { pattern: /^\/register$/, nav: '', page: (root) => registerPage(root), bare: true },
  { pattern: /^\/candidate$/, nav: 'candidate', page: (root) => candidateDashboardPage(root) },
  { pattern: /^\/employer$/, nav: 'employer', page: (root) => employerDashboardPage(root) },
  { pattern: /^\/admin$/, nav: 'admin', page: (root) => adminDashboardPage(root), bare: true },
];

export function startRouter(appRoot) {
  async function render() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, queryString] = hash.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryString || '').entries());
    const route = routes.find((r) => r.pattern.test(path));
    window.scrollTo(0, 0);
    if (!route) {
      appRoot.innerHTML = `${navbar()}<main id="page"></main>${footer()}`;
      bindNavbar();
      return notFoundPage(document.getElementById('page'));
    }
    const match = route.pattern.exec(path);
    appRoot.innerHTML = `${navbar(route.nav)}<main id="page"></main>${route.bare ? '' : footer()}`;
    bindNavbar();
    await route.page(document.getElementById('page'), query, match && match[1]);
  }
  window.addEventListener('hashchange', render);
  render();
}
