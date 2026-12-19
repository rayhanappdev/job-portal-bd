'use strict';
/** Tiny pattern router: register(method, '/api/jobs/:id', handler, guard). */
class Router {
  constructor() { this.routes = []; }
  add(method, pattern, handler, guard) {
    const keys = [];
    const regex = new RegExp('^' + pattern.replace(/:[^/]+/g, (m) => { keys.push(m.slice(1)); return '([^/]+)'; }) + '$');
    this.routes.push({ method, pattern, regex, keys, handler, guard });
    return this;
  }
  get(p, h, g) { return this.add('GET', p, h, g); }
  post(p, h, g) { return this.add('POST', p, h, g); }
  put(p, h, g) { return this.add('PUT', p, h, g); }
  delete(p, h, g) { return this.add('DELETE', p, h, g); }
  match(method, pathname) {
    for (const route of this.routes) {
      if (route.method !== method) continue;
      const m = route.regex.exec(pathname);
      if (m) {
        const params = {};
        route.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        return { route, params };
      }
    }
    return null;
  }
}
module.exports = Router;
