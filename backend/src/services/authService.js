'use strict';
/** Registration, login and profile business logic. */
const store = require('../models/store');
const { hashPassword, verifyPassword } = require('../utils/hash');
const { sign } = require('../utils/token');
const { isEmail, isBdPhone, requireFields, cleanString } = require('../utils/validate');
const { badRequest, unauthorized, conflict } = require('../utils/errors');
const { publicUser } = require('../models/serializers');

function issueToken(user) {
  return { token: sign({ sub: user.id, role: user.role }), user: publicUser(user) };
}
function register(body) {
  requireFields(body, ['name', 'email', 'password', 'role']);
  const role = cleanString(body.role);
  if (!['candidate', 'employer'].includes(role)) throw badRequest('Role must be candidate or employer');
  if (!isEmail(body.email)) throw badRequest('Please provide a valid email address');
  if (String(body.password).length < 6) throw badRequest('Password must be at least 6 characters');
  if (body.phone && !isBdPhone(body.phone)) throw badRequest('Please provide a valid Bangladeshi mobile number');
  if (store.userByEmail(body.email)) throw conflict('An account with this email already exists');

  let companyId = null;
  if (role === 'employer') {
    requireFields(body, ['companyName']);
    const existing = [...store.companies.values()].find(
      (c) => c.name.toLowerCase() === cleanString(body.companyName).toLowerCase());
    if (existing) companyId = existing.id;
    else {
      companyId = store.newId('cmp');
      store.companies.set(companyId, {
        id: companyId, name: cleanString(body.companyName, 120),
        industry: cleanString(body.industry, 80) || 'General',
        location: cleanString(body.location, 60) || 'Dhaka',
        size: cleanString(body.companySize, 40) || '11-50',
        founded: new Date().getFullYear(), website: cleanString(body.website, 200),
        logoColor: '#0f766e', verified: false,
        description: cleanString(body.companyDescription, 1000) || `${cleanString(body.companyName, 120)} is hiring on ChakriBD.`,
        cover: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      });
    }
  }
  const user = {
    id: store.newId('usr'), name: cleanString(body.name, 100),
    email: cleanString(body.email).toLowerCase(), passwordHash: hashPassword(String(body.password)),
    role, phone: cleanString(body.phone, 20), location: cleanString(body.location, 60) || 'Dhaka',
    headline: cleanString(body.headline, 160),
    skills: Array.isArray(body.skills) ? body.skills.map((s) => cleanString(s, 40)).filter(Boolean).slice(0, 20) : [],
    companyId, status: 'active', createdAt: new Date().toISOString(),
  };
  store.users.set(user.id, user);
  return issueToken(user);
}
function login(body) {
  requireFields(body, ['email', 'password']);
  const user = store.userByEmail(body.email);
  if (!user || !verifyPassword(String(body.password), user.passwordHash)) {
    throw unauthorized('Invalid email or password');
  }
  if (user.status !== 'active') throw unauthorized('This account has been suspended. Contact ChakriBD support.');
  return issueToken(user);
}
function updateProfile(user, body) {
  if (body.phone && !isBdPhone(body.phone)) throw badRequest('Please provide a valid Bangladeshi mobile number');
  ['name', 'phone', 'location', 'headline'].forEach((f) => {
    if (body[f] !== undefined) user[f] = cleanString(body[f], f === 'headline' ? 160 : 100);
  });
  if (Array.isArray(body.skills)) {
    user.skills = body.skills.map((s) => cleanString(s, 40)).filter(Boolean).slice(0, 20);
  }
  return publicUser(user);
}
function changePassword(user, body) {
  requireFields(body, ['currentPassword', 'newPassword']);
  if (!verifyPassword(String(body.currentPassword), user.passwordHash)) throw unauthorized('Current password is incorrect');
  if (String(body.newPassword).length < 6) throw badRequest('New password must be at least 6 characters');
  user.passwordHash = hashPassword(String(body.newPassword));
  return { message: 'Password updated successfully' };
}
module.exports = { register, login, updateProfile, changePassword };
