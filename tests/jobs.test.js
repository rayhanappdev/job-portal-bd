'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./helpers');

let ctx;
before(async () => { ctx = await startServer(); });
after(async () => { await ctx.close(); });

test('jobs list is paginated and seeded with 20+ jobs', async () => {
  const { status, json } = await ctx.call('GET', '/api/jobs?limit=50');
  assert.equal(status, 200);
  assert.ok(json.pagination.total >= 20, `expected 20+ jobs, got ${json.pagination.total}`);
  assert.ok(json.data[0].company.name);
});
test('search filters by keyword across title and skills', async () => {
  const { json } = await ctx.call('GET', '/api/jobs?q=flutter');
  assert.ok(json.data.length >= 1);
  assert.ok(json.data.every((j) => JSON.stringify(j).toLowerCase().includes('flutter')));
});
test('category, location and type filters combine', async () => {
  const { json } = await ctx.call('GET', '/api/jobs?category=it&location=Dhaka&type=full-time&limit=50');
  assert.ok(json.data.length >= 1);
  assert.ok(json.data.every((j) => j.category === 'it' && j.location === 'Dhaka' && j.type === 'full-time'));
});
test('salary sort puts highest salary first', async () => {
  const { json } = await ctx.call('GET', '/api/jobs?sort=salary-high&limit=50');
  const salaries = json.data.map((j) => j.salaryMax);
  assert.deepEqual(salaries, [...salaries].sort((a, b) => b - a));
});
test('featured jobs endpoint returns only featured jobs', async () => {
  const { json } = await ctx.call('GET', '/api/jobs/featured');
  assert.ok(json.data.length >= 3);
  assert.ok(json.data.every((j) => j.featured));
});
test('job detail increments view count and 404s for unknown id', async () => {
  const first = await ctx.call('GET', '/api/jobs/job_001');
  const second = await ctx.call('GET', '/api/jobs/job_001');
  assert.equal(second.json.data.views, first.json.data.views + 1);
  const missing = await ctx.call('GET', '/api/jobs/job_nope');
  assert.equal(missing.status, 404);
});
test('employer can post a job; candidate cannot', async () => {
  const payload = { title: 'Test Developer Role', category: 'it', type: 'remote', location: 'Remote', description: 'A test role.', salaryMin: 50000, salaryMax: 70000, skills: 'JavaScript, Node.js' };
  const candidate = await ctx.login('candidate@chakribd.com', 'candidate123');
  const denied = await ctx.call('POST', '/api/jobs', { token: candidate.token, body: payload });
  assert.equal(denied.status, 403);
  const employer = await ctx.login('employer@chakribd.com', 'employer123');
  const created = await ctx.call('POST', '/api/jobs', { token: employer.token, body: payload });
  assert.equal(created.status, 201);
  assert.deepEqual(created.json.data.skills, ['JavaScript', 'Node.js']);
});
test('job validation rejects inverted salary range', async () => {
  const employer = await ctx.login('employer@chakribd.com', 'employer123');
  const { status } = await ctx.call('POST', '/api/jobs', {
    token: employer.token,
    body: { title: 'Bad Salary', category: 'it', type: 'full-time', location: 'Dhaka', description: 'x', salaryMin: 90000, salaryMax: 10000 },
  });
  assert.equal(status, 400);
});
test('saved jobs: save, list, duplicate conflict, remove', async () => {
  const { token } = await ctx.login('nusrat@chakribd.com', 'candidate123');
  const saved = await ctx.call('POST', '/api/saved/job_007', { token });
  assert.equal(saved.status, 201);
  const dup = await ctx.call('POST', '/api/saved/job_007', { token });
  assert.equal(dup.status, 409);
  const list = await ctx.call('GET', '/api/saved', { token });
  assert.ok(list.json.data.some((s) => s.jobId === 'job_007'));
  const removed = await ctx.call('DELETE', '/api/saved/job_007', { token });
  assert.equal(removed.status, 200);
});
test('companies list includes open job counts; company jobs work', async () => {
  const { json } = await ctx.call('GET', '/api/companies?limit=50');
  assert.ok(json.data.length >= 10);
  assert.ok(json.data.every((c) => typeof c.openJobs === 'number'));
  const jobs = await ctx.call('GET', '/api/companies/cmp_brac/jobs');
  assert.ok(jobs.json.data.length >= 3);
  assert.ok(jobs.json.data.every((j) => j.companyId === 'cmp_brac'));
});
