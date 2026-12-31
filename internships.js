const express = require("express");
const { db } = require("../database");
const { validateInternship } = require("../validation");
const router = express.Router();

function present(row) {
  return { ...row, skills: JSON.parse(row.skills || "[]") };
}

router.get("/", (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 9));
  const search = String(req.query.search || "").trim().slice(0, 100);
  const domain = String(req.query.domain || "").trim();
  const mode = String(req.query.mode || "").trim();
  const where = [];
  const params = {};
  if (search) { where.push("(title LIKE @search OR company LIKE @search OR description LIKE @search OR skills LIKE @search)"); params.search = `%${search}%`; }
  if (domain) { where.push("domain = @domain"); params.domain = domain; }
  if (mode) { where.push("work_mode = @mode"); params.mode = mode; }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = db.prepare(`SELECT COUNT(*) AS total FROM internships ${clause}`).get(params).total;
  const rows = db.prepare(`SELECT * FROM internships ${clause} ORDER BY created_at DESC, id DESC LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit, offset: (page - 1) * limit });
  res.json({ success: true, data: rows.map(present), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM internships WHERE id = ?").get(Number(req.params.id));
  if (!row) return res.status(404).json({ success: false, error: "Internship not found." });
  res.json({ success: true, data: present(row) });
});

router.post("/", (req, res) => {
  const { data, errors } = validateInternship(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ success: false, error: "Please correct the highlighted fields.", details: errors });
  const result = db.prepare(`
    INSERT INTO internships (title,company,domain,location,work_mode,duration,stipend,description,skills,apply_url)
    VALUES (@title,@company,@domain,@location,@work_mode,@duration,@stipend,@description,@skills,@apply_url)
  `).run({ ...data, skills: JSON.stringify(data.skills) });
  const created = db.prepare("SELECT * FROM internships WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ success: true, message: "Internship created.", data: present(created) });
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare("SELECT id FROM internships WHERE id = ?").get(id)) return res.status(404).json({ success: false, error: "Internship not found." });
  const { data, errors } = validateInternship(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ success: false, error: "Please correct the highlighted fields.", details: errors });
  db.prepare(`
    UPDATE internships SET title=@title,company=@company,domain=@domain,location=@location,
    work_mode=@work_mode,duration=@duration,stipend=@stipend,description=@description,
    skills=@skills,apply_url=@apply_url,updated_at=CURRENT_TIMESTAMP WHERE id=@id
  `).run({ ...data, skills: JSON.stringify(data.skills), id });
  res.json({ success: true, message: "Internship updated.", data: present(db.prepare("SELECT * FROM internships WHERE id=?").get(id)) });
});

router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM internships WHERE id = ?").run(Number(req.params.id));
  if (!result.changes) return res.status(404).json({ success: false, error: "Internship not found." });
  res.json({ success: true, message: "Internship deleted." });
});

module.exports = router;
