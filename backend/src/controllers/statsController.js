'use strict';
const statsService = require('../services/statsService');
const store = require('../models/store');
const { ok } = require('../utils/response');

module.exports = {
  health: (req, res) => ok(res, { status: 'ok', service: 'ChakriBD API', time: new Date().toISOString() }),
  overview: (req, res) => ok(res, statsService.overview()),
  categories: (req, res) => ok(res, statsService.overview().categories),
  locations: (req, res) => ok(res, store.locations),
  candidate: (req, res) => ok(res, statsService.candidateStats(req.user)),
  employer: (req, res) => ok(res, statsService.employerStats(req.user)),
  admin: (req, res) => ok(res, statsService.adminStats()),
};
