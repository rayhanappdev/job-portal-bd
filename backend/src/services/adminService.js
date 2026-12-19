'use strict';
/** Admin-only management of users, jobs and applications. */
const store = require('../models/store');
const { cleanString, paginate } = require('../utils/validate');
const { badRequest, notFound } = require('../utils/errors');
const { publicUser, publicJob, publicApplication } = require('../models/serializers');

function listUsers(query) {
  let items = [...store.users.values()];
  const q = cleanString(query.q).toLowerCase();
  if (q) items = items.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q));
  if (query.role) items = items.filter((u) => u.role === query.role);
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return paginate(items.map(publicUser), query);
}
function setUserStatus(id, status) {
  if (!['active', 'suspended'].includes(status)) throw badRequest('Status must be active or suspended');
  const user = store.users.get(id);
  if (!user) throw notFound('User not found');
  if (user.role === 'admin') throw badRequest('Admin accounts cannot be suspended');
  user.status = status;
  return publicUser(user);
}
function deleteUser(id) {
  const user = store.users.get(id);
  if (!user) throw notFound('User not found');
  if (user.role === 'admin') throw badRequest('Admin accounts cannot be deleted');
  store.users.delete(id);
  return { message: 'User deleted successfully' };
}
function listAllJobs(query) {
  let items = [...store.jobs.values()];
  if (query.status) items = items.filter((j) => j.status === query.status);
  items.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
  return paginate(items.map(publicJob), query);
}
function setJobStatus(id, status) {
  if (!['published', 'draft', 'closed'].includes(status)) throw badRequest('Status must be published, draft or closed');
  const job = store.jobs.get(id);
  if (!job) throw notFound('Job not found');
  job.status = status;
  return publicJob(job);
}
function listAllApplications(query) {
  let items = [...store.applications.values()];
  if (query.status) items = items.filter((a) => a.status === query.status);
  items.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
  return paginate(items.map(publicApplication), query);
}
module.exports = { listUsers, setUserStatus, deleteUser, listAllJobs, setJobStatus, listAllApplications };
