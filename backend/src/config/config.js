'use strict';
/** Central runtime configuration, read once from the environment. */
const path = require('path');

const config = {
  port: Number(process.env.PORT) || 4020,
  host: process.env.HOST || '127.0.0.1',
  env: process.env.NODE_ENV || 'development',
  tokenSecret: process.env.TOKEN_SECRET || 'chakribd-dev-secret-change-in-production',
  tokenTtlMs: (Number(process.env.TOKEN_TTL_HOURS) || 72) * 60 * 60 * 1000,
  frontendDir: path.join(__dirname, '..', '..', '..', 'frontend'),
  maxBodyBytes: 1024 * 1024,
};
module.exports = config;
