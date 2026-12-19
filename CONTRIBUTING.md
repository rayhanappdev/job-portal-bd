# Contributing to ChakriBD

Thanks for your interest in improving ChakriBD, a job portal for Bangladesh
by Md Rabbi Rayhan.

## Getting started
1. Fork and clone the repository.
2. Run `npm start` (no dependencies to install) and open http://127.0.0.1:4020.
3. Run `npm test` before and after your change — all 30 tests must pass.
4. Run `npm run check` to syntax-check every JavaScript file.

## Guidelines
- Keep the zero-dependency rule: backend uses Node.js built-ins only,
  frontend uses vanilla JS ES modules with no build step.
- Follow the layered structure: routes → controllers → services → models.
- New API endpoints need a test in `tests/`.
- Use conventional commit messages (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Open a pull request with a clear description of what changed and why.
