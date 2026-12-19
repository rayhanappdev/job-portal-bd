'use strict';
/** Company listing, detail and employer company-profile logic. */
const store = require('../models/store');
const { requireFields, cleanString, paginate } = require('../utils/validate');
const { notFound, forbidden } = require('../utils/errors');
const { publicCompany, publicJob } = require('../models/serializers');

function listCompanies(query) {
  let items = [...store.companies.values()];
  const q = cleanString(query.q).toLowerCase();
  if (q) items = items.filter((c) => `${c.name} ${c.industry} ${c.location}`.toLowerCase().includes(q));
  if (query.location) items = items.filter((c) => c.location === query.location);
  if (query.industry) items = items.filter((c) => c.industry === query.industry);
  items.sort((a, b) => Number(b.verified) - Number(a.verified) || a.name.localeCompare(b.name));
  return paginate(items.map(publicCompany), query);
}
function getCompany(id) {
  const company = store.companies.get(id);
  if (!company) throw notFound('Company not found');
  return publicCompany(company);
}
function companyJobs(id) {
  getCompany(id);
  return [...store.jobs.values()].filter((j) => j.companyId === id && j.status === 'published')
    .sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt)).map(publicJob);
}
function createCompany(user, body) {
  requireFields(body, ['name', 'industry', 'location']);
  const company = {
    id: store.newId('cmp'), name: cleanString(body.name, 120),
    industry: cleanString(body.industry, 80), location: cleanString(body.location, 60),
    size: cleanString(body.size, 40) || '11-50',
    founded: Number(body.founded) || new Date().getFullYear(),
    website: cleanString(body.website, 200), logoColor: cleanString(body.logoColor, 20) || '#0f766e',
    verified: user.role === 'admin' ? Boolean(body.verified) : false,
    description: cleanString(body.description, 1500),
    cover: cleanString(body.cover, 500) || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  };
  store.companies.set(company.id, company);
  if (user.role === 'employer' && !user.companyId) user.companyId = company.id;
  return publicCompany(company);
}
function updateCompany(user, id, body) {
  const company = store.companies.get(id);
  if (!company) throw notFound('Company not found');
  if (user.role !== 'admin' && user.companyId !== id) throw forbidden('You can only edit your own company profile');
  ['name', 'industry', 'location', 'size', 'website', 'description', 'logoColor', 'cover'].forEach((f) => {
    if (body[f] !== undefined) company[f] = cleanString(body[f], f === 'description' ? 1500 : 500);
  });
  if (body.founded) company.founded = Number(body.founded) || company.founded;
  if (user.role === 'admin' && body.verified !== undefined) company.verified = Boolean(body.verified);
  return publicCompany(company);
}
function deleteCompany(id) {
  if (!store.companies.has(id)) throw notFound('Company not found');
  store.companies.delete(id);
  [...store.jobs.values()].filter((j) => j.companyId === id).forEach((j) => store.jobs.delete(j.id));
  return { message: 'Company and its job posts deleted' };
}
module.exports = { listCompanies, getCompany, companyJobs, createCompany, updateCompany, deleteCompany };
