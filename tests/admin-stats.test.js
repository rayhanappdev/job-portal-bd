'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./helpers');

let ctx;
before(async () => { ctx = await startServer(); });
after(async () => { await ctx.close(); });

test('overview stats include categories with job counts', async () => {
  const { status, json } = await ctx.call('GET', '/api/stats/overview');
  assert.equal(status, 200);
  assert.ok(json.data.totalJobs >= 20);
  assert.equal(json.data.categories.length, 8);
  assert.ok(json.data.categories.find((c) => c.id === 'it').jobs >= 5);
});
test('categories and locations endpoints respond', async () => {
  const cats = await ctx.call('GET', '/api/categories');
  assert.ok(cats.json.data.some((c) => c.id === 'garments'));
  const locs = await ctx.call('GET', '/api/locations');
  assert.ok(locs.json.data.includes('Chattogram'));
});
test('admin stats are admin-only and include 7-day series', async () => {
  const candidate = await ctx.login('candidate@chakribd.com', 'candidate123');
  const denied = await ctx.call('GET', '/api/admin/stats', { token: candidate.token });
  assert.equal(denied.status, 403);
  const admin = await ctx.login('admin@chakribd.com', 'admin123');
  const { status, json } = await ctx.call('GET', '/api/admin/stats', { token: admin.token });
  assert.equal(status, 200);
  assert.equal(json.data.last7Days.length, 7);
  assert.ok(json.data.usersByRole.candidate >= 2);
});
test('admin can suspend a user and suspended user cannot log in', async () => {
  const admin = await ctx.login('admin@chakribd.com', 'admin123');
  const suspended = await ctx.call('PUT', '/api/admin/users/usr_candidate2/status', {
    token: admin.token, body: { status: 'suspended' },
  });
  assert.equal(suspended.status, 200);
  const login = await ctx.call('POST', '/api/auth/login', { body: { email: 'nusrat@chakribd.com', password: 'candidate123' } });
  assert.equal(login.status, 401);
  await ctx.call('PUT', '/api/admin/users/usr_candidate2/status', { token: admin.token, body: { status: 'active' } });
});
test('admin cannot suspend another admin account', async () => {
  const admin = await ctx.login('admin@chakribd.com', 'admin123');
  const { status } = await ctx.call('PUT', '/api/admin/users/usr_admin/status', {
    token: admin.token, body: { status: 'suspended' },
  });
  assert.equal(status, 400);
});
test('candidate and employer dashboard stats respond', async () => {
  const candidate = await ctx.login('candidate@chakribd.com', 'candidate123');
  const cStats = await ctx.call('GET', '/api/stats/candidate', { token: candidate.token });
  assert.equal(cStats.status, 200);
  assert.ok(cStats.json.data.applications >= 2);
  const employer = await ctx.login('employer@chakribd.com', 'employer123');
  const eStats = await ctx.call('GET', '/api/stats/employer', { token: employer.token });
  assert.equal(eStats.status, 200);
  assert.ok(eStats.json.data.totalJobs >= 5);
});
test('unknown API route returns JSON 404', async () => {
  const { status, json } = await ctx.call('GET', '/api/does-not-exist');
  assert.equal(status, 404);
  assert.equal(json.success, false);
});
