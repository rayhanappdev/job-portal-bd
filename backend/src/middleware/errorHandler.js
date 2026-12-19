'use strict';
/** Central error handler: HttpErrors keep their status, others become 500. */
const { HttpError } = require('../utils/errors');
const { fail } = require('../utils/response');
const config = require('../config/config');

function errorHandler(err, req, res) {
  if (err instanceof HttpError) return fail(res, err.status, err.message, err.details);
  if (config.env !== 'test') console.error('[error]', req.method, req.url, err);
  return fail(res, 500, 'Internal server error');
}
module.exports = errorHandler;
