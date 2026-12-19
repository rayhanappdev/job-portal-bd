'use strict';
/** HTTP app: API routing + static serving of the frontend SPA. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('./config/config');
const buildRouter = require('./routes');
const cors = require('./middleware/cors');
const parseBody = require('./middleware/bodyParser');
const { attachUser } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./middleware/logger');
const { fail } = require('./utils/response');

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.normalize(path.join(config.frontendDir, rel));
  if (!filePath.startsWith(config.frontendDir)) return fail(res, 403, 'Forbidden');
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // SPA fallback for unknown non-API paths
      return fs.readFile(path.join(config.frontendDir, 'index.html'), (e2, index) => {
        if (e2) return fail(res, 404, 'Not found');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(index);
      });
    }
    res.writeHead(200, { 'Content-Type': `${MIME[path.extname(filePath)] || 'application/octet-stream'}; charset=utf-8` });
    res.end(content);
  });
}

function createApp() {
  const router = buildRouter();
  return http.createServer(async (req, res) => {
    const startedAt = Date.now();
    logger(req, res, startedAt);
    try {
      if (cors(req, res)) return;
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname.replace(/\/+$/, '') || '/';
      if (!pathname.startsWith('/api/')) return serveStatic(req, res, pathname);
      const matched = router.match(req.method, pathname);
      if (!matched) return fail(res, 404, `No route for ${req.method} ${pathname}`);
      req.params = matched.params;
      req.query = Object.fromEntries(url.searchParams.entries());
      req.body = await parseBody(req);
      attachUser(req);
      if (matched.route.guard) matched.route.guard(req);
      await matched.route.handler(req, res);
    } catch (err) {
      errorHandler(err, req, res);
    }
  });
}
module.exports = createApp;
