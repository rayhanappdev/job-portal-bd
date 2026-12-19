'use strict';
/** Reads and parses a JSON request body with a size cap. */
const config = require('../config/config');
const { badRequest } = require('../utils/errors');

function parseBody(req) {
  return new Promise((resolve, reject) => {
    if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return resolve({});
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > config.maxBodyBytes) reject(badRequest('Request body too large'));
      else chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(badRequest('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}
module.exports = parseBody;
