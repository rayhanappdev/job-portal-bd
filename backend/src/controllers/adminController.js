'use strict';
const adminService = require('../services/adminService');
const companyService = require('../services/companyService');
const { ok } = require('../utils/response');

const paged = (res, r) => ok(res, r.data, 200, { pagination: r.pagination });
module.exports = {
  users: (req, res) => paged(res, adminService.listUsers(req.query)),
  setUserStatus: (req, res) => ok(res, adminService.setUserStatus(req.params.id, req.body.status)),
  deleteUser: (req, res) => ok(res, adminService.deleteUser(req.params.id)),
  jobs: (req, res) => paged(res, adminService.listAllJobs(req.query)),
  setJobStatus: (req, res) => ok(res, adminService.setJobStatus(req.params.id, req.body.status)),
  applications: (req, res) => paged(res, adminService.listAllApplications(req.query)),
  companies: (req, res) => paged(res, companyService.listCompanies(req.query)),
  deleteCompany: (req, res) => ok(res, companyService.deleteCompany(req.params.id)),
};
