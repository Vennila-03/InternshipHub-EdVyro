const allowedModes = ["Remote", "Hybrid", "On-site"];
const domains = ["Web Development", "Data Science", "UI/UX Design", "Cybersecurity", "Cloud Computing", "Mobile Development", "AI / ML", "Marketing"];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateInternship(body) {
  const data = {
    title: clean(body.title), company: clean(body.company), domain: clean(body.domain),
    location: clean(body.location), work_mode: clean(body.work_mode),
    duration: clean(body.duration), stipend: clean(body.stipend),
    description: clean(body.description), apply_url: clean(body.apply_url),
    skills: Array.isArray(body.skills) ? body.skills.map(clean).filter(Boolean).slice(0, 12) : []
  };
  const errors = {};
  for (const field of ["title","company","domain","location","work_mode","duration","stipend","description","apply_url"]) {
    if (!data[field]) errors[field] = "This field is required.";
  }
  if (data.title.length > 100) errors.title = "Keep the title under 100 characters.";
  if (data.company.length > 100) errors.company = "Keep the company name under 100 characters.";
  if (data.description.length > 2000) errors.description = "Description must be 2,000 characters or less.";
  if (data.work_mode && !allowedModes.includes(data.work_mode)) errors.work_mode = "Choose Remote, Hybrid, or On-site.";
  if (data.domain && !domains.includes(data.domain)) errors.domain = "Choose a listed domain.";
  try {
    const url = new URL(data.apply_url);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
  } catch { if (data.apply_url) errors.apply_url = "Enter a valid http or https URL."; }
  return { data, errors };
}

function validateApplication(body) {
  const data = {
    applicant_name: clean(body.applicant_name),
    applicant_email: clean(body.applicant_email).toLowerCase(),
    portfolio_url: clean(body.portfolio_url)
  };
  const errors = {};
  if (data.applicant_name.length < 2) errors.applicant_name = "Enter your name (at least 2 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.applicant_email)) errors.applicant_email = "Enter a valid email address.";
  if (data.portfolio_url) {
    try { const u = new URL(data.portfolio_url); if (!["http:","https:"].includes(u.protocol)) throw new Error(); }
    catch { errors.portfolio_url = "Enter a valid http or https URL."; }
  }
  return { data, errors };
}

module.exports = { validateInternship, validateApplication, domains, allowedModes };
