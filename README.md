# ChakriBD — Job Portal for Bangladesh

A complete full-stack job portal for Bangladesh: candidates search and apply for
jobs, employers post vacancies and manage applicants, and admins run the whole
platform from a separate console. Built with a **zero-dependency Node.js
backend** (only built-in modules) and a **vanilla JavaScript SPA frontend**
(ES modules, no build step).

![ChakriBD home page](https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80)

**Author:** Md Rabbi Rayhan

## Features

### For candidates
- Hero search with keyword + location, popular search tags and live stats
- Browse 26 seeded jobs across IT, Bank & Finance, NGO, Garments, Pharma,
  Sales, Education and Engineering — in Dhaka, Chattogram, Khulna, Sylhet,
  Rajshahi and Remote
- Filters (category, location, job type, minimum salary), sorting
  (newest / salary / deadline) and pagination
- Rich job detail pages: salary in BDT, skills, responsibilities,
  requirements, deadline countdown, similar jobs
- Apply with a cover letter, expected salary and CV name; save/bookmark jobs
- Candidate dashboard: application tracking with statuses
  (applied → shortlisted → interview → selected / rejected), saved jobs,
  editable profile with skills

### For employers
- Register with a company profile (created automatically if new)
- Post, edit, close/publish and delete job listings from a modal form
- Applicant inbox with cover letters and one-click status updates
  (shortlist, interview, select, reject)
- Dashboard stats: posts, published jobs, applications, views, status chart

### For admins (separate sidebar console)
- Platform overview with stat cards and CSS bar charts
  (applications last 7 days, jobs by category, users by role)
- Manage users (suspend/activate/delete), jobs (publish/draft/close),
  companies and all applications

### Platform
- Dark / light theme toggle, fully responsive, toast notifications,
  loading / empty / error states, inline SVG icons (no emoji art)
- Auth with scrypt password hashing and HMAC-signed tokens, role guards
- Input validation (email, Bangladeshi mobile numbers, salary ranges,
  deadlines), consistent JSON error envelope, CORS

## Demo accounts

> These are **demo accounts** seeded for evaluation only.

| Role      | Email                     | Password       |
|-----------|---------------------------|----------------|
| Candidate | `candidate@chakribd.com`  | `candidate123` |
| Employer  | `employer@chakribd.com`   | `employer123`  |
| Admin     | `admin@chakribd.com`      | `admin123`     |

The login page also has one-click demo login buttons.

## Tech stack

- **Backend:** Node.js (>= 18) built-in `http` server, layered architecture
  (routes → controllers → services → models), in-memory store with rich
  Bangladeshi seed data, `crypto` scrypt + HMAC tokens — zero npm dependencies
- **Frontend:** Vanilla JS SPA (hash routing, ES modules), modern CSS with
  design tokens and dark mode, Unsplash photography, inline SVG icons
- **Tests:** Node's built-in test runner (`node:test`) — 30 integration tests
  against the real HTTP API

## Folder structure

```
job-portal-bd/
├── backend/
│   ├── server.js                  # Entry point
│   └── src/
│       ├── app.js                 # HTTP app: API routing + static frontend
│       ├── config/config.js       # Environment configuration
│       ├── routes/                # Route table + tiny pattern router
│       ├── controllers/           # HTTP layer (auth, jobs, companies, ...)
│       ├── services/              # Business logic
│       ├── models/                # In-memory store + serializers
│       ├── middleware/            # Auth, CORS, body parser, errors, logger
│       ├── data/seed.js           # Companies, jobs, users seed data
│       └── utils/                 # Hashing, tokens, validation, responses
├── frontend/
│   ├── index.html
│   └── src/
│       ├── css/                   # main, layout, components, pages, dashboard, responsive
│       └── js/
│           ├── main.js, router.js
│           ├── pages/             # home, jobs, jobDetail, companies, login,
│           │                      # register, candidate/employer/admin dashboards
│           ├── components/        # navbar, footer, cards, charts, modal, toast
│           ├── services/          # api client, auth service
│           └── utils/             # format, storage, dom helpers
├── tests/                         # node:test integration tests (30 tests)
├── package.json
├── .env.example
└── LICENSE
```

## How to run

No `npm install` needed — there are zero dependencies.

```bash
git clone https://github.com/rayhanappdev/job-portal-bd.git
cd job-portal-bd
npm start
```

Then open <http://127.0.0.1:4020> in your browser.
The API health check is at <http://127.0.0.1:4020/api/health>.

Optional configuration (see `.env.example`): `PORT`, `HOST`, `TOKEN_SECRET`,
`TOKEN_TTL_HOURS`, `NODE_ENV`.

### Run the tests

```bash
npm test        # 30 integration tests with node:test
npm run check   # syntax-check every JavaScript file
```

## API overview (42 endpoints)

| Area | Endpoints |
|------|-----------|
| Meta | `GET /api/health`, `GET /api/stats/overview`, `GET /api/categories`, `GET /api/locations` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password` |
| Jobs | `GET /api/jobs` (search/filter/sort/paginate), `GET /api/jobs/featured`, `GET /api/jobs/mine`, `GET /api/jobs/:id`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id` |
| Saved jobs | `GET /api/saved`, `POST /api/saved/:jobId`, `DELETE /api/saved/:jobId` |
| Companies | `GET /api/companies`, `GET /api/companies/:id`, `GET /api/companies/:id/jobs`, `POST /api/companies`, `PUT /api/companies/:id` |
| Applications | `POST /api/applications`, `GET /api/applications/mine`, `GET /api/applications/employer`, `GET /api/applications/:id`, `PUT /api/applications/:id/status`, `DELETE /api/applications/:id` |
| Stats | `GET /api/stats/candidate`, `GET /api/stats/employer` |
| Admin | `GET /api/admin/stats`, `GET /api/admin/users`, `PUT /api/admin/users/:id/status`, `DELETE /api/admin/users/:id`, `GET /api/admin/jobs`, `PUT /api/admin/jobs/:id/status`, `GET /api/admin/applications`, `GET /api/admin/companies`, `DELETE /api/admin/companies/:id` |

Example:

```bash
curl "http://127.0.0.1:4020/api/jobs?category=it&location=Dhaka&sort=salary-high"
curl -X POST http://127.0.0.1:4020/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"candidate@chakribd.com","password":"candidate123"}'
```

## Screenshots

Run the project and explore: home page with hero search, job listing with
filters, job detail with apply modal, candidate / employer dashboards, and
the separate admin console with charts. Demo logins are one click away on
the login page.

## License

MIT © Md Rabbi Rayhan
