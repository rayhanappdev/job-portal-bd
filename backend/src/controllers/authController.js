'use strict';
const authService = require('../services/authService');
const { ok } = require('../utils/response');
const { publicUser } = require('../models/serializers');

module.exports = {
  register: (req, res) => ok(res, authService.register(req.body), 201),
  login: (req, res) => ok(res, authService.login(req.body)),
  me: (req, res) => ok(res, publicUser(req.user)),
  updateProfile: (req, res) => ok(res, authService.updateProfile(req.user, req.body)),
  changePassword: (req, res) => ok(res, authService.changePassword(req.user, req.body)),
  logout: (req, res) => ok(res, { message: 'Logged out. Please discard your token on the client.' }),
};
