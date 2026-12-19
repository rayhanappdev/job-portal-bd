'use strict';
/** Job search, filtering, CRUD and bookmark logic. */
const store = require('../models/store');
const { requireFields, cleanString, toInt, paginate } = require('../utils/validate');
const { badRequest, notFound, forbidden, conflict } = require('../utils/errors');
const { publicJob } = require('../models/serializers');

const TYPES = ['full-time', 'part-time', 'remote', 'internship', 'contract'];
const published = () => [...store.jobs.values()].filter((j) => j.status === 'published');

function searchJobs(query) {
  let items = published();
  const q = cleanString(query.q).toLowerCase();
  if (q) items = items.filter((j) => {
    const company = store.companies.get(j.companyId);
    return [j.title, j.description, j.location, company && company.name, ...(j.skills || [])]
      .join(' ').toLowerCase().includes(q);
  });
  if (query.category) items = items.filter((j) => j.category === query.category);
  if (query.location) items = items.filter((j) => j.location === query.location);
  if (query.type) items = items.filter((j) => j.type === query.type);
  if (query.companyId) items = items.filter((j) => j.companyId === query.companyId);
  if (query.minSalary) items = items.filter((j) => j.salaryMax >= toInt(query.minSalary, 0));
  if (query.featured === 'true') items = items.filter((j) => j.featured);
  const sort = query.sort || 'newest';
  const by = {
    newest: (a, b) => new Date(b.postedAt) - new Date(a.postedAt),
    oldest: (a, b) => new Date(a.postedAt) - new Date(b.postedAt),
    'salary-high': (a, b) => b.salaryMax - a.salaryMax,
    'salary-low': (a, b) => a.salaryMin - b.salaryMin,
    deadline: (a, b) => new Date(a.deadline) - new Date(b.deadline),
  };
  items.sort(by[sort] || by.newest);
  const page = paginate(items.map(publicJob), query);
  return page;
}
function getJob(id, { countView = false } = {}) {
  const job = store.jobs.get(id);
  if (!job) throw notFound('Job not found');
  if (countView) job.views = (job.views || 0) + 1;
  return publicJob(job);
}
function validateJobBody(body, partial = false) {
  if (!partial) requireFields(body, ['title', 'category', 'type', 'location', 'description']);
  if (body.type && !TYPES.includes(body.type)) throw badRequest(`Job type must be one of: ${TYPES.join(', ')}`);
  if (body.category && !store.categories.some((c) => c.id === body.category)) throw badRequest('Unknown job category');
  const min = toInt(body.salaryMin, 0); const max = toInt(body.salaryMax, 0);
  if (min && max && max < min) throw badRequest('Maximum salary cannot be less than minimum salary');
  if (body.deadline && new Date(body.deadline) < new Date()) throw badRequest('Deadline must be in the future');
}
function jobFields(body) {
  const list = (v) => Array.isArray(v) ? v.map((s) => cleanString(s, 300)).filter(Boolean)
    : cleanString(v, 2000).split('\n').map((s) => s.trim()).filter(Boolean);
  return {
    title: cleanString(body.title, 160), category: cleanString(body.category, 40),
    type: cleanString(body.type, 30), location: cleanString(body.location, 60),
    salaryMin: toInt(body.salaryMin, 0), salaryMax: toInt(body.salaryMax, 0),
    salaryNote: cleanString(body.salaryNote, 160) || 'Monthly, negotiable for experienced candidates',
    experience: cleanString(body.experience, 60) || 'Not specified',
    education: cleanString(body.education, 160) || 'Not specified',
    skills: Array.isArray(body.skills) ? body.skills.map((s) => cleanString(s, 40)).filter(Boolean)
      : cleanString(body.skills, 500).split(',').map((s) => s.trim()).filter(Boolean),
    description: cleanString(body.description, 4000),
    responsibilities: list(body.responsibilities), requirements: list(body.requirements),
    deadline: body.deadline ? new Date(body.deadline).toISOString()
      : new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    vacancies: Math.max(1, toInt(body.vacancies, 1)), featured: Boolean(body.featured),
  };
}
function createJob(user, body) {
  validateJobBody(body);
  const companyId = user.role === 'admin' && body.companyId ? body.companyId : user.companyId;
  if (!companyId || !store.companies.has(companyId)) throw badRequest('Your account is not linked to a company yet');
  const job = {
    id: store.newId('job'), ...jobFields(body), companyId, employerId: user.id,
    status: body.status === 'draft' ? 'draft' : 'published',
    postedAt: new Date().toISOString(), views: 0,
  };
  store.jobs.set(job.id, job);
  return publicJob(job);
}
function ownJob(user, id) {
  const job = store.jobs.get(id);
  if (!job) throw notFound('Job not found');
  if (user.role !== 'admin' && job.employerId !== user.id) throw forbidden('You can only manage your own job posts');
  return job;
}
function updateJob(user, id, body) {
  const job = ownJob(user, id);
  validateJobBody(body, true);
  const fields = jobFields({ ...job, ...body });
  Object.assign(job, fields);
  if (body.status && ['published', 'draft', 'closed'].includes(body.status)) job.status = body.status;
  return publicJob(job);
}
function deleteJob(user, id) {
  const job = ownJob(user, id);
  store.jobs.delete(job.id);
  [...store.applications.values()].filter((a) => a.jobId === id).forEach((a) => store.applications.delete(a.id));
  return { message: 'Job deleted successfully' };
}
function myJobs(user) {
  return [...store.jobs.values()].filter((j) => j.employerId === user.id)
    .sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt)).map(publicJob);
}
function featuredJobs(limit = 6) {
  return published().filter((j) => j.featured)
    .sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt)).slice(0, limit).map(publicJob);
}
function saveJob(user, jobId) {
  if (!store.jobs.has(jobId)) throw notFound('Job not found');
  const exists = [...store.savedJobs.values()].find((s) => s.userId === user.id && s.jobId === jobId);
  if (exists) throw conflict('This job is already in your saved list');
  const saved = { id: store.newId('sav'), userId: user.id, jobId, savedAt: new Date().toISOString() };
  store.savedJobs.set(saved.id, saved);
  return saved;
}
function unsaveJob(user, jobId) {
  const saved = [...store.savedJobs.values()].find((s) => s.userId === user.id && s.jobId === jobId);
  if (!saved) throw notFound('Saved job not found');
  store.savedJobs.delete(saved.id);
  return { message: 'Removed from saved jobs' };
}
function savedJobs(user) {
  return [...store.savedJobs.values()].filter((s) => s.userId === user.id)
    .sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
    .map((s) => ({ ...s, job: publicJob(store.jobs.get(s.jobId)) })).filter((s) => s.job);
}
module.exports = { searchJobs, getJob, createJob, updateJob, deleteJob, myJobs, featuredJobs, saveJob, unsaveJob, savedJobs, TYPES };
