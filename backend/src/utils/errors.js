'use strict';
/** Typed HTTP error so services can fail with a status + safe message. */
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details || null;
  }
}
const badRequest = (msg, details) => new HttpError(400, msg, details);
const unauthorized = (msg = 'Authentication required') => new HttpError(401, msg);
const forbidden = (msg = 'You do not have permission for this action') => new HttpError(403, msg);
const notFound = (msg = 'Resource not found') => new HttpError(404, msg);
const conflict = (msg) => new HttpError(409, msg);
module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict };
