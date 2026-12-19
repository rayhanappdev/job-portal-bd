'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./helpers');

let ctx;
before(async () => { ctx = await startServer(); });
after(async () => { await ctx.close(); });

test('candidate applies, duplicate apply conflicts, employer sees it', async () => {
  const candidate = await ctx.login('nusrat@chakribd.com', 'candidate123');
  const applied = await ctx.call('POST', '/api/applications', {
    token: candidate.token,
    body: { jobId: 'job_009', coverLetter: 'I would love this credit analyst role.', expectedSalary: 65000 },
  });
  assert.equal(applied.status, 201);
  assert.equal(applied.json.data.status, 'applied');
  const dup = await ctx.call('POST', '/api/applications', {
    token: candidate.token, body: { jobId: 'job_009', coverLetter: 'Again please.' },
  });
  assert.equal(dup.status, 409);
  const employer = await ctx.login('hr@brac-demo.com', 'employer123');
  const inbox = await ctx.call('GET', '/api/applications/employer?jobId=job_009', { token: employer.token });
  assert.ok(inbox.json.data.some((a) => a.candidate.email === 'nusrat@chakribd.com'));
});
test('employer updates application status through the pipeline', async () => {
  const employer = await ctx.login('employer@chakribd.com', 'employer123');
  const inbox = await ctx.call('GET', '/api/applications/employer', { token: employer.token });
  const target = inbox.json.data.find((a) => a.id === 'app_001');
  assert.ok(target, 'seed application app_001 should be in employer inbox');
  const updated = await ctx.call('PUT', '/api/applications/app_001/status', {
    token: employer.token, body: { status: 'interview' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.json.data.status, 'interview');
});
test('status update rejects invalid status and non-owner employer', async () => {
  const employer = await ctx.login('employer@chakribd.com', 'employer123');
  const bad = await ctx.call('PUT', '/api/applications/app_001/status', { token: employer.token, body: { status: 'hired-maybe' } });
  assert.equal(bad.status, 400);
  const other = await ctx.login('hr@brac-demo.com', 'employer123');
  const denied = await ctx.call('PUT', '/api/applications/app_001/status', { token: other.token, body: { status: 'rejected' } });
  assert.equal(denied.status, 403);
});
test('candidate sees own applications and can withdraw', async () => {
  const candidate = await ctx.login('candidate@chakribd.com', 'candidate123');
  const mine = await ctx.call('GET', '/api/applications/mine', { token: candidate.token });
  assert.ok(mine.json.data.length >= 2);
  const withdrawn = await ctx.call('DELETE', '/api/applications/app_002', { token: candidate.token });
  assert.equal(withdrawn.status, 200);
  assert.equal(withdrawn.json.data.status, 'withdrawn');
});
test('applying requires candidate role and a cover letter', async () => {
  const employer = await ctx.login('employer@chakribd.com', 'employer123');
  const denied = await ctx.call('POST', '/api/applications', { token: employer.token, body: { jobId: 'job_001', coverLetter: 'hi' } });
  assert.equal(denied.status, 403);
  const candidate = await ctx.login('candidate@chakribd.com', 'candidate123');
  const noLetter = await ctx.call('POST', '/api/applications', { token: candidate.token, body: { jobId: 'job_002' } });
  assert.equal(noLetter.status, 400);
});
