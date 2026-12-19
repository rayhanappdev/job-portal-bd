'use strict';
/** Test helper: boots the real HTTP app on an ephemeral port. */
process.env.NODE_ENV = 'test';
const createApp = require('../backend/src/app');
const store = require('../backend/src/models/store');

async function startServer() {
  store.reset();
  const server = createApp();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, { token, body } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, json: await res.json() };
  };
  const login = async (email, password) => (await call('POST', '/api/auth/login', { body: { email, password } })).json.data;
  return { server, base, call, login, close: () => new Promise((r) => server.close(r)) };
}
module.exports = { startServer };
