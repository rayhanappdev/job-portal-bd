'use strict';
/** Job application lifecycle: apply, track, shortlist, interview, reject. */
const store = require('../models/store');
const { requireFields, cleanString, toInt } = require('../utils/validate');
const { badRequest, notFound, forbidden, conflict } = require('../utils/errors');
const { publicApplication } = require('../models/serializers');

const STATUSES = ['applied', 'shortlisted', 'interview', 'selected', 'rejected', 'withdrawn'];

function apply(user, body) {
  requireFields(body, ['jobId', 'coverLetter']);
  const job = store.jobs.get(body.jobId);
  if (!job || job.status !== 'published') throw notFound('This job is no longer accepting applications');
  if (new Date(job.deadline) < new Date()) throw badRequest('The application deadline for this job has passed');
  const duplicate = [...store.applications.values()].find(
    (a) => a.jobId === job.id && a.candidateId === user.id && a.status !== 'withdrawn');
  if (duplicate) throw conflict('You have already applied for this job');
  const application = {
    id: store.newId('app'), jobId: job.id, candidateId: user.id,
    coverLetter: cleanString(body.coverLetter, 3000),
    resumeName: cleanString(body.resumeName, 160) || 'CV.pdf',
    expectedSalary: toInt(body.expectedSalary, 0), status: 'applied',
    appliedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  store.applications.set(application.id, application);
  return publicApplication(application);
}
function myApplications(user) {
  return [...store.applications.values()].filter((a) => a.candidateId === user.id)
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)).map(publicApplication);
}
function employerApplications(user, query = {}) {
  const myJobIds = new Set([...store.jobs.values()]
    .filter((j) => user.role === 'admin' || j.employerId === user.id).map((j) => j.id));
  let items = [...store.applications.values()].filter((a) => myJobIds.has(a.jobId));
  if (query.jobId) items = items.filter((a) => a.jobId === query.jobId);
  if (query.status) items = items.filter((a) => a.status === query.status);
  return items.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)).map(publicApplication);
}
function getApplication(user, id) {
  const app = store.applications.get(id);
  if (!app) throw notFound('Application not found');
  const job = store.jobs.get(app.jobId);
  const allowed = user.role === 'admin' || app.candidateId === user.id || (job && job.employerId === user.id);
  if (!allowed) throw forbidden('You cannot view this application');
  return publicApplication(app);
}
function updateStatus(user, id, status) {
  if (!STATUSES.includes(status)) throw badRequest(`Status must be one of: ${STATUSES.join(', ')}`);
  const app = store.applications.get(id);
  if (!app) throw notFound('Application not found');
  const job = store.jobs.get(app.jobId);
  if (user.role !== 'admin' && (!job || job.employerId !== user.id)) {
    throw forbidden('Only the employer who posted this job can update application status');
  }
  app.status = status;
  app.updatedAt = new Date().toISOString();
  return publicApplication(app);
}
function withdraw(user, id) {
  const app = store.applications.get(id);
  if (!app) throw notFound('Application not found');
  if (app.candidateId !== user.id) throw forbidden('You can only withdraw your own application');
  app.status = 'withdrawn';
  app.updatedAt = new Date().toISOString();
  return publicApplication(app);
}
module.exports = { apply, myApplications, employerApplications, getApplication, updateStatus, withdraw, STATUSES };
