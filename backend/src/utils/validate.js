'use strict';
/** Small validation helpers shared by controllers/services. */
const { badRequest } = require('./errors');

const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isBdPhone = (v) => typeof v === 'string' && /^(\+880|0)1[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ''));

function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
  if (missing.length) throw badRequest(`Missing required field(s): ${missing.join(', ')}`, { missing });
}
function cleanString(v, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}
function toInt(v, fallback) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : fallback;
}
function paginate(items, query) {
  const page = Math.max(1, toInt(query.page, 1));
  const limit = Math.min(50, Math.max(1, toInt(query.limit, 10)));
  const total = items.length;
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}
module.exports = { isEmail, isBdPhone, requireFields, cleanString, toInt, paginate };
