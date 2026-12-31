const express = require("express");
const { db } = require("../database");
const { validateApplication } = require("../validation");
const router = express.Router();

router.post("/", (req, res) => {
  const internshipId = Number(req.body?.internship_id);
  if (!Number.isInteger(internshipId) || internshipId < 1) return res.status(400).json({ success: false, error: "A valid internship_id is required." });
  if (!db.prepare("SELECT id FROM internships WHERE id=?").get(internshipId)) return res.status(404).json({ success: false, error: "Internship not found." });
  const { data, errors } = validateApplication(req.body || {});
  if (Object.keys(errors).length) return res.status(400).json({ success: false, error: "Please correct the form.", details: errors });
  try {
    const result = db.prepare("INSERT INTO applications (internship_id,applicant_name,applicant_email,portfolio_url) VALUES (?,?,?,?)")
      .run(internshipId, data.applicant_name, data.applicant_email, data.portfolio_url);
    res.status(201).json({ success: true, message: "Application recorded.", data: { id: result.lastInsertRowid, internship_id: internshipId, ...data } });
  } catch (error) {
    if (String(error.code).includes("SQLITE_CONSTRAINT_UNIQUE")) return res.status(409).json({ success: false, error: "You have already applied to this internship with this email." });
    throw error;
  }
});

router.get("/", (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const total = db.prepare("SELECT COUNT(*) AS total FROM applications").get().total;
  const data = db.prepare(`
    SELECT a.id,a.internship_id,a.applicant_name,a.applicant_email,a.portfolio_url,a.created_at,
    i.title AS internship_title,i.company FROM applications a JOIN internships i ON i.id=a.internship_id
    ORDER BY a.created_at DESC LIMIT ? OFFSET ?
  `).all(limit, (page - 1) * limit);
  res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

module.exports = router;
