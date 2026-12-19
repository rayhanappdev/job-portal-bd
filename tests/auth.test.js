'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./helpers');

let ctx;
before(async () => { ctx = await startServer(); });
after(async () => { await ctx.close(); });

test('health endpoint reports ok', async () => {
  const { status, json } = await ctx.call('GET', '/api/health');
  assert.equal(status, 200);
  assert.equal(json.data.status, 'ok');
});
test('demo candidate can log in and receives a token', async () => {
  const data = await ctx.login('candidate@chakribd.com', 'candidate123');
  assert.ok(data.token);
  assert.equal(data.user.role, 'candidate');
  assert.equal(data.user.passwordHash, undefined);
});
test('login rejects a wrong password', async () => {
  const { status } = await ctx.call('POST', '/api/auth/login', { body: { email: 'candidate@chakribd.com', password: 'wrong-pass' } });
  assert.equal(status, 401);
});
test('register creates a candidate and rejects duplicate email', async () => {
  const body = { name: 'Test User', email: 'test.user@example.com', password: 'secret123', role: 'candidate', phone: '+8801712345678' };
  const first = await ctx.call('POST', '/api/auth/register', { body });
  assert.equal(first.status, 201);
  assert.equal(first.json.data.user.email, 'test.user@example.com');
  const dup = await ctx.call('POST', '/api/auth/register', { body });
  assert.equal(dup.status, 409);
});
test('register validates email and password length', async () => {
  const badEmail = await ctx.call('POST', '/api/auth/register', { body: { name: 'X', email: 'not-an-email', password: 'secret123', role: 'candidate' } });
  assert.equal(badEmail.status, 400);
  const shortPw = await ctx.call('POST', '/api/auth/register', { body: { name: 'X', email: 'x@example.com', password: '123', role: 'candidate' } });
  assert.equal(shortPw.status, 400);
});
test('employer registration creates and links a company', async () => {
  const { status, json } = await ctx.call('POST', '/api/auth/register', {
    body: { name: 'HR Person', email: 'hr@newco.example.com', password: 'secret123', role: 'employer', companyName: 'NewCo Bangladesh', industry: 'IT & Software', location: 'Dhaka' },
  });
  assert.equal(status, 201);
  assert.ok(json.data.user.companyId);
  assert.equal(json.data.user.company.name, 'NewCo Bangladesh');
});
test('protected route rejects missing token and accepts valid token', async () => {
  const anon = await ctx.call('GET', '/api/auth/me');
  assert.equal(anon.status, 401);
  const { token } = await ctx.login('admin@chakribd.com', 'admin123');
  const me = await ctx.call('GET', '/api/auth/me', { token });
  assert.equal(me.status, 200);
  assert.equal(me.json.data.role, 'admin');
});
test('profile update persists headline and skills', async () => {
  const { token } = await ctx.login('candidate@chakribd.com', 'candidate123');
  const { status, json } = await ctx.call('PUT', '/api/auth/profile', {
    token, body: { headline: 'Full-stack Developer', skills: ['Node.js', 'React'] },
  });
  assert.equal(status, 200);
  assert.equal(json.data.headline, 'Full-stack Developer');
  assert.deepEqual(json.data.skills, ['Node.js', 'React']);
});
