'use strict';
/** Tiny request logger (silent in tests). */
const config = require('../config/config');
function logger(req, res, startedAt) {
  if (config.env === 'test') return;
  res.on('finish', () => {
    console.log(`${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
  });
}
module.exports = logger;
