'use strict';
/** Shape database records into safe API payloads (never leak hashes). */
const store = require('./store');

const publicUser = (u) => u && ({
  id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone || '',
  location: u.location || '', headline: u.headline || '', skills: u.skills || [],
  companyId: u.companyId || null, status: u.status, createdAt: u.createdAt,
  company: u.companyId ? publicCompany(store.companies.get(u.companyId)) : null,
});
const publicCompany = (c) => c && ({
  id: c.id, name: c.name, industry: c.industry, location: c.location, size: c.size,
  founded: c.founded, website: c.website, logoColor: c.logoColor, verified: c.verified,
  description: c.description, cover: c.cover,
  openJobs: [...store.jobs.values()].filter((j) => j.companyId === c.id && j.status === 'published').length,
});
const publicJob = (j) => j && ({
  ...j,
  company: publicCompany(store.companies.get(j.companyId)),
  applicants: [...store.applications.values()].filter((a) => a.jobId === j.id).length,
});
const publicApplication = (a) => a && ({
  ...a,
  job: publicJob(store.jobs.get(a.jobId)),
  candidate: publicUser(store.users.get(a.candidateId)),
});
module.exports = { publicUser, publicCompany, publicJob, publicApplication };
