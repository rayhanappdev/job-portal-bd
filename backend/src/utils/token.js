'use strict';
/** Minimal HMAC-signed tokens (JWT-shaped, zero dependencies). */
const crypto = require('crypto');
const config = require('../config/config');

const b64url = (buf) => Buffer.from(buf).toString('base64url');
function sign(payload) {
  const body = b64url(JSON.stringify({ ...payload, exp: Date.now() + config.tokenTtlMs }));
  const sig = crypto.createHmac('sha256', config.tokenSecret).update(body).digest('base64url');
  return `${body}.${sig}`;
}
function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', config.tokenSecret).update(body).digest('base64url');
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch { return null; }
}
module.exports = { sign, verify };
