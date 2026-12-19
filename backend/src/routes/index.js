'use strict';
/**
 * All ChakriBD API routes in one readable table.
 * Guards: auth = any logged-in user; roles(...) = restricted roles.
 */
const Router = require('./router');
const { requireAuth, requireRole } = require('../middleware/auth');
const auth = require('../controllers/authController');
const jobs = require('../controllers/jobController');
const companies = require('../controllers/companyController');
const applications = require('../controllers/applicationController');
const stats = require('../controllers/statsController');
const admin = require('../controllers/adminController');

const guard = (fn) => (req) => fn(req);
const authGuard = guard(requireAuth);
const roles = (...r) => guard((req) => requireRole(req, ...r));

function buildRouter() {
  const r = new Router();
  // Meta & discovery
  r.get('/api/health', stats.health);
  r.get('/api/stats/overview', stats.overview);
  r.get('/api/categories', stats.categories);
  r.get('/api/locations', stats.locations);
  // Auth & profile
  r.post('/api/auth/register', auth.register);
  r.post('/api/auth/login', auth.login);
  r.post('/api/auth/logout', auth.logout, authGuard);
  r.get('/api/auth/me', auth.me, authGuard);
  r.put('/api/auth/profile', auth.updateProfile, authGuard);
  r.put('/api/auth/password', auth.changePassword, authGuard);
  // Jobs (specific paths before :id)
  r.get('/api/jobs', jobs.list);
  r.get('/api/jobs/featured', jobs.featured);
  r.get('/api/jobs/mine', jobs.mine, roles('employer', 'admin'));
  r.get('/api/jobs/:id', jobs.detail);
  r.post('/api/jobs', jobs.create, roles('employer', 'admin'));
  r.put('/api/jobs/:id', jobs.update, roles('employer', 'admin'));
  r.delete('/api/jobs/:id', jobs.remove, roles('employer', 'admin'));
  // Saved jobs
  r.get('/api/saved', jobs.saved, authGuard);
  r.post('/api/saved/:jobId', jobs.save, authGuard);
  r.delete('/api/saved/:jobId', jobs.unsave, authGuard);
  // Companies
  r.get('/api/companies', companies.list);
  r.get('/api/companies/:id', companies.detail);
  r.get('/api/companies/:id/jobs', companies.jobs);
  r.post('/api/companies', companies.create, roles('employer', 'admin'));
  r.put('/api/companies/:id', companies.update, roles('employer', 'admin'));
  // Applications
  r.post('/api/applications', applications.apply, roles('candidate'));
  r.get('/api/applications/mine', applications.mine, roles('candidate'));
  r.get('/api/applications/employer', applications.employer, roles('employer', 'admin'));
  r.get('/api/applications/:id', applications.detail, authGuard);
  r.put('/api/applications/:id/status', applications.updateStatus, roles('employer', 'admin'));
  r.delete('/api/applications/:id', applications.withdraw, roles('candidate'));
  // Dashboard stats
  r.get('/api/stats/candidate', stats.candidate, roles('candidate'));
  r.get('/api/stats/employer', stats.employer, roles('employer', 'admin'));
  // Admin console
  r.get('/api/admin/stats', stats.admin, roles('admin'));
  r.get('/api/admin/users', admin.users, roles('admin'));
  r.put('/api/admin/users/:id/status', admin.setUserStatus, roles('admin'));
  r.delete('/api/admin/users/:id', admin.deleteUser, roles('admin'));
  r.get('/api/admin/jobs', admin.jobs, roles('admin'));
  r.put('/api/admin/jobs/:id/status', admin.setJobStatus, roles('admin'));
  r.get('/api/admin/applications', admin.applications, roles('admin'));
  r.get('/api/admin/companies', admin.companies, roles('admin'));
  r.delete('/api/admin/companies/:id', admin.deleteCompany, roles('admin'));
  return r;
}
module.exports = buildRouter;
