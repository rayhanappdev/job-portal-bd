'use strict';
const applicationService = require('../services/applicationService');
const { ok } = require('../utils/response');

module.exports = {
  apply: (req, res) => ok(res, applicationService.apply(req.user, req.body), 201),
  mine: (req, res) => ok(res, applicationService.myApplications(req.user)),
  employer: (req, res) => ok(res, applicationService.employerApplications(req.user, req.query)),
  detail: (req, res) => ok(res, applicationService.getApplication(req.user, req.params.id)),
  updateStatus: (req, res) => ok(res, applicationService.updateStatus(req.user, req.params.id, req.body.status)),
  withdraw: (req, res) => ok(res, applicationService.withdraw(req.user, req.params.id)),
};
