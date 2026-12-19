'use strict';
/**
 * In-memory data store. Keeps collections in Maps for O(1) lookups and
 * exposes tiny helpers so services never touch raw arrays directly.
 * Swapping this file for a real database later only touches services.
 */
const crypto = require('crypto');
const { buildSeed } = require('../data/seed');

class Store {
  constructor() { this.reset(); }
  reset() {
    const seed = buildSeed();
    this.companies = new Map(seed.companies.map((c) => [c.id, c]));
    this.users = new Map(seed.users.map((u) => [u.id, u]));
    this.jobs = new Map(seed.jobs.map((j) => [j.id, j]));
    this.applications = new Map(seed.applications.map((a) => [a.id, a]));
    this.savedJobs = new Map(seed.savedJobs.map((s) => [s.id, s]));
    this.categories = seed.categories;
    this.locations = seed.locations;
  }
  newId(prefix) { return `${prefix}_${crypto.randomBytes(6).toString('hex')}`; }
  userByEmail(email) {
    const target = String(email || '').toLowerCase();
    return [...this.users.values()].find((u) => u.email.toLowerCase() === target) || null;
  }
}
const store = new Store();
module.exports = store;
