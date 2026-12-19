'use strict';
const companyService = require('../services/companyService');
const { ok } = require('../utils/response');

module.exports = {
  list: (req, res) => { const r = companyService.listCompanies(req.query); ok(res, r.data, 200, { pagination: r.pagination }); },
  detail: (req, res) => ok(res, companyService.getCompany(req.params.id)),
  jobs: (req, res) => ok(res, companyService.companyJobs(req.params.id)),
  create: (req, res) => ok(res, companyService.createCompany(req.user, req.body), 201),
  update: (req, res) => ok(res, companyService.updateCompany(req.user, req.params.id, req.body)),
  remove: (req, res) => ok(res, companyService.deleteCompany(req.params.id)),
};
