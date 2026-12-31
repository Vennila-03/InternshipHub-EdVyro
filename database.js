const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

const databaseDirectory = path.join(__dirname, "..", "database");
if (!fs.existsSync(databaseDirectory)) fs.mkdirSync(databaseDirectory, { recursive: true });

const db = new Database(path.join(databaseDirectory, "internshiphub.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS internships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      domain TEXT NOT NULL,
      location TEXT NOT NULL,
      work_mode TEXT NOT NULL CHECK(work_mode IN ('Remote','Hybrid','On-site')),
      duration TEXT NOT NULL,
      stipend TEXT NOT NULL,
      description TEXT NOT NULL,
      skills TEXT NOT NULL DEFAULT '[]',
      apply_url TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      internship_id INTEGER NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
      applicant_name TEXT NOT NULL,
      applicant_email TEXT NOT NULL,
      portfolio_url TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(internship_id, applicant_email)
    );
    CREATE INDEX IF NOT EXISTS idx_internships_domain ON internships(domain);
    CREATE INDEX IF NOT EXISTS idx_internships_created ON internships(created_at);
  `);

  const count = db.prepare("SELECT COUNT(*) AS total FROM internships").get().total;
  if (count === 0) {
    const seed = require("../database/seed.json");
    const insert = db.prepare(`
      INSERT INTO internships
      (title, company, domain, location, work_mode, duration, stipend, description, skills, apply_url)
      VALUES (@title,@company,@domain,@location,@work_mode,@duration,@stipend,@description,@skills,@apply_url)
    `);
    const transaction = db.transaction(rows => rows.forEach(row => insert.run({
      ...row, skills: JSON.stringify(row.skills)
    })));
    transaction(seed);
  }
}

module.exports = { db, initializeDatabase };
