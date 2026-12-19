'use strict';
/** Authentication + role guards. Attaches req.user when a token is valid. */
const { verify } = require('../utils/token');
const store = require('../models/store');
const { unauthorized, forbidden } = require('../utils/errors');

function attachUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token ? verify(token) : null;
  req.user = payload ? store.users.get(payload.sub) || null : null;
  if (req.user && req.user.status !== 'active') req.user = null;
  return req.user;
}
function requireAuth(req) { if (!req.user) throw unauthorized('Please log in to continue'); }
function requireRole(req, ...roles) {
  requireAuth(req);
  if (!roles.includes(req.user.role)) throw forbidden(`This action requires role: ${roles.join(' or ')}`);
}
module.exports = { attachUser, requireAuth, requireRole };
