const express = require("express");
const helmet = require("helmet");
const path = require("path");
const { initializeDatabase } = require("./src/database");
const internshipRoutes = require("./src/routes/internships");
const applicationRoutes = require("./src/routes/applications");

const app = express();
const PORT = process.env.PORT || 3000;

initializeDatabase();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "InternshipHub API is running", timestamp: new Date().toISOString() });
});

app.use("/api/internships", internshipRoutes);
app.use("/api/applications", applicationRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, error: "API endpoint not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, error: "Something went wrong. Please try again." });
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`InternshipHub running on http://localhost:${PORT}`));
