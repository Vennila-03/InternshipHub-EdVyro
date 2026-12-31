# EdVyro Submission Checklist

## Before publishing
- [ ] Run `npm install` successfully.
- [ ] Run `npm start` and open http://localhost:3000.
- [ ] Confirm internship cards appear.
- [ ] Test search, domain filter, work-mode filter and reset.
- [ ] Test details dialog and application form.
- [ ] Test empty results and retry/error state (for example, stop the server and reload).
- [ ] Test API: `/api/health`.
- [ ] Test CRUD endpoints using Postman or curl.
- [ ] Test invalid data returns HTTP 400.
- [ ] Test duplicate application returns HTTP 409.
- [ ] Capture genuine desktop and mobile screenshots.
- [ ] Add screenshots to README.
- [ ] Push repository to GitHub.
- [ ] Deploy with persistent storage for SQLite.
- [ ] Verify the deployed website and `/api/health`.
- [ ] Submit the same project URL to EdVyro and share it on LinkedIn.

## GitHub commands

```bash
git init
git add .
git commit -m "Build responsive InternshipHub full-stack project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/internshiphub.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username and create the empty repository on GitHub first.

## LinkedIn post draft

I’m excited to share **InternshipHub – Internship Discovery & Application Platform**, a full-stack project I built as part of my Full Stack Development learning journey.

The project brings together a responsive internship discovery interface and a REST API backed by SQLite.

**Key features:**
- Responsive internship listings for mobile, tablet and desktop
- Search and filters by domain and work mode
- Internship details and application form
- REST API with CRUD operations and pagination
- Server-side validation and duplicate application prevention
- Persistent SQLite database with sample records

**Tech stack:** HTML, CSS, JavaScript, Node.js, Express.js and SQLite.

This project helped me practise semantic HTML, responsive design, DOM rendering, API development, database integration and validation.

🔗 Live Demo: [PASTE YOUR DEPLOYED URL]
💻 GitHub: [PASTE YOUR REPOSITORY URL]

#FullStackDevelopment #WebDevelopment #HTML #CSS #JavaScript #NodeJS #ExpressJS #SQLite #InternshipProject #LearningByBuilding
