'use strict';
const jobService = require('../services/jobService');
const { ok } = require('../utils/response');

module.exports = {
  list: (req, res) => { const r = jobService.searchJobs(req.query); ok(res, r.data, 200, { pagination: r.pagination }); },
  featured: (req, res) => ok(res, jobService.featuredJobs(Number(req.query.limit) || 6)),
  detail: (req, res) => ok(res, jobService.getJob(req.params.id, { countView: true })),
  create: (req, res) => ok(res, jobService.createJob(req.user, req.body), 201),
  update: (req, res) => ok(res, jobService.updateJob(req.user, req.params.id, req.body)),
  remove: (req, res) => ok(res, jobService.deleteJob(req.user, req.params.id)),
  mine: (req, res) => ok(res, jobService.myJobs(req.user)),
  saved: (req, res) => ok(res, jobService.savedJobs(req.user)),
  save: (req, res) => ok(res, jobService.saveJob(req.user, req.params.jobId), 201),
  unsave: (req, res) => ok(res, jobService.unsaveJob(req.user, req.params.jobId)),
};
