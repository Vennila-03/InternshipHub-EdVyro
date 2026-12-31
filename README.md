# InternshipHub — Internship Discovery & Application Platform

A responsive internship listing interface and REST API built with semantic HTML, CSS, vanilla JavaScript, Node.js, Express and SQLite. This project combines the two EdVyro task briefs into one deployable application.

## Features

### Responsive internship board
- Mobile-first responsive layout for phones, tablets and desktops.
- Semantic HTML landmarks, skip link, descriptive labels and keyboard-friendly native controls.
- Search by role, company, description or skill.
- Domain and work-mode filters, reset action, empty state and API error/retry state.
- Internship detail dialog and quick application form.
- Accessible status announcements and visible focus states.
- Reduced-motion preference support.

### REST API and persistent data
- SQLite persistence with schema and fictional seed records.
- Internship CRUD endpoints.
- Search, domain and work-mode filtering.
- Pagination with page, limit, total and totalPages metadata.
- Server-side validation and consistent JSON error responses.
- Application creation and listing endpoints.
- Duplicate application prevention per internship and email.
- URL validation restricted to HTTP and HTTPS.
- Foreign keys and indexes.

## Tech stack
- Frontend: HTML5, CSS3, vanilla JavaScript (no frontend framework).
- Backend: Node.js and Express.
- Database: SQLite via better-sqlite3.
- Security basics: Helmet, JSON request size limit, parameterized SQL statements and input validation.

## Run locally

Requirements: Node.js 20 or newer and npm.

1. Download and extract the project.
2. Open a terminal inside the `InternshipHub` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The database is created automatically at `database/internshiphub.db` on first start and seeded from `database/seed.json`.

For development with automatic restart:

```bash
npm run dev
```

## API reference

Base URL: `/api`

### Health check
`GET /api/health`

### List internships
`GET /api/internships?page=1&limit=9&search=frontend&domain=Web%20Development&mode=Remote`

Successful response:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 9,
    "total": 0,
    "totalPages": 0
  }
}
```

### Get one internship
`GET /api/internships/:id`

### Create internship
`POST /api/internships`

Example JSON body:

```json
{
  "title": "Frontend Developer Intern",
  "company": "Example Studio",
  "domain": "Web Development",
  "location": "Chennai, India",
  "work_mode": "Remote",
  "duration": "3 months",
  "stipend": "₹8,000 / month",
  "description": "Build accessible web interfaces with a mentor.",
  "skills": ["HTML", "CSS", "JavaScript"],
  "apply_url": "https://example.com/apply"
}
```

### Update internship
`PUT /api/internships/:id`

Uses the same validated JSON body as create.

### Delete internship
`DELETE /api/internships/:id`

### Submit an application
`POST /api/applications`

```json
{
  "internship_id": 1,
  "applicant_name": "Alex Morgan",
  "applicant_email": "alex@example.com",
  "portfolio_url": "https://example.com"
}
```

A duplicate application for the same internship and email returns HTTP `409 Conflict`.

### List applications
`GET /api/applications?page=1&limit=10`

## HTTP status codes
- `200` — successful read/update/delete.
- `201` — resource created.
- `400` — invalid input.
- `404` — record or route not found.
- `409` — duplicate application.
- `500` — unexpected server error.

## Project structure

```text
InternshipHub/
├── database/
│   ├── schema.sql
│   └── seed.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── src/
│   ├── routes/
│   │   ├── applications.js
│   │   └── internships.js
│   ├── database.js
│   └── validation.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Deployment

This app is designed to deploy as one Node web service because Express serves both the API and the frontend.

1. Push this folder to a public GitHub repository.
2. Create a Node.js web service on a hosting provider that supports persistent disks/volumes.
3. Build command: `npm install`
4. Start command: `npm start`
5. Attach a persistent disk and set `DB_PATH` support before using this publicly if you change the database path; the starter currently stores SQLite at `database/internshiphub.db`.
6. Set `NODE_ENV=production`.
7. Open the deployed URL and check `/api/health`.

**Important SQLite hosting note:** The hosting platform must preserve the `database` directory between restarts and deployments. If your provider has an ephemeral filesystem, use a persistent disk or migrate to a managed PostgreSQL database before treating this as a production service. Never rely on an ephemeral container filesystem for user applications.

## Screenshots for submission

After running the app locally or deploying it, capture genuine screenshots:
- Desktop home page and internship cards.
- Mobile responsive layout.
- Search/filter results.
- Internship detail and application form.
- API health response or API examples.

Save them in a `screenshots/` folder and add them to this README if your reviewer expects screenshots. Do not use mock screenshots as proof of a live deployment.

## Notes and limitations

- Seed records are fictional examples; `example.com` application links are placeholders and are not real employer application pages.
- The application form demonstrates validated persistent application capture. It does not represent a real employer recruitment workflow.
- The API currently has no administrator authentication. Do not expose create/update/delete endpoints to an untrusted public audience without adding authentication and authorization.
- For a production release, add rate limiting, CSRF strategy where applicable, audit logging, backups, monitoring and administrator access control.

## Task coverage checklist

- [x] Plan semantic page structure.
- [x] Render reusable internship cards from API data.
- [x] Search and domain/work-mode filters.
- [x] Empty and error states.
- [x] Keyboard-friendly controls, labels and responsive breakpoints.
- [x] Internship data model and response format.
- [x] List, detail, create, update and delete endpoints.
- [x] Input validation and consistent status codes.
- [x] SQLite schema and fictional seed data.
- [x] Pagination and duplicate application prevention.
- [ ] Add genuine screenshots after running/deploying.
- [ ] Publish repository and deployed preview URL.
