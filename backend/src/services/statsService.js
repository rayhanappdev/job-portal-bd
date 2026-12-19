'use strict';
/** Aggregated statistics for home page, dashboards and admin console. */
const store = require('../models/store');

const countBy = (items, key) => items.reduce((acc, item) => {
  const k = typeof key === 'function' ? key(item) : item[key];
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {});

function overview() {
  const jobs = [...store.jobs.values()].filter((j) => j.status === 'published');
  const byCategory = countBy(jobs, 'category');
  return {
    totalJobs: jobs.length,
    totalCompanies: store.companies.size,
    totalCandidates: [...store.users.values()].filter((u) => u.role === 'candidate').length,
    totalApplications: store.applications.size,
    categories: store.categories.map((c) => ({ ...c, jobs: byCategory[c.id] || 0 })),
    locations: store.locations.map((name) => ({ name, jobs: jobs.filter((j) => j.location === name).length })),
    jobTypes: countBy(jobs, 'type'),
  };
}
function candidateStats(user) {
  const apps = [...store.applications.values()].filter((a) => a.candidateId === user.id);
  return {
    applications: apps.length,
    byStatus: countBy(apps, 'status'),
    savedJobs: [...store.savedJobs.values()].filter((s) => s.userId === user.id).length,
    profileComplete: Boolean(user.headline && user.phone && (user.skills || []).length),
  };
}
function employerStats(user) {
  const jobs = [...store.jobs.values()].filter((j) => j.employerId === user.id);
  const jobIds = new Set(jobs.map((j) => j.id));
  const apps = [...store.applications.values()].filter((a) => jobIds.has(a.jobId));
  return {
    totalJobs: jobs.length,
    publishedJobs: jobs.filter((j) => j.status === 'published').length,
    totalApplications: apps.length,
    byStatus: countBy(apps, 'status'),
    totalViews: jobs.reduce((sum, j) => sum + (j.views || 0), 0),
  };
}
function adminStats() {
  const users = [...store.users.values()];
  const jobs = [...store.jobs.values()];
  const apps = [...store.applications.values()];
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
    const label = d.toISOString().slice(0, 10);
    return {
      date: label,
      applications: apps.filter((a) => a.appliedAt.slice(0, 10) === label).length,
      jobs: jobs.filter((j) => j.postedAt.slice(0, 10) === label).length,
    };
  });
  return {
    ...overview(),
    totalUsers: users.length,
    usersByRole: countBy(users, 'role'),
    jobsByStatus: countBy(jobs, 'status'),
    applicationsByStatus: countBy(apps, 'status'),
    jobsByCategory: countBy(jobs, 'category'),
    last7Days,
  };
}
module.exports = { overview, candidateStats, employerStats, adminStats, countBy };
