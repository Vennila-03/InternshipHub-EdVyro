const state = { page: 1, limit: 9, search: "", domain: "", mode: "", totalPages: 1, currentInternship: null };
const $ = (selector) => document.querySelector(selector);
const grid = $("#internship-grid");
const statusMessage = $("#status-message");
const dialog = $("#details-dialog");
let searchTimer;

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  let payload;
  try { payload = await response.json(); } catch { throw new Error("The server returned an unreadable response."); }
  if (!response.ok) {
    const error = new Error(payload.error || "Request failed.");
    error.details = payload.details || {};
    error.status = response.status;
    throw error;
  }
  return payload;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
}

function setStatus(message = "") { statusMessage.textContent = message; }

function renderCard(item) {
  const skills = item.skills.slice(0, 4).map(skill => `<span>${escapeHTML(skill)}</span>`).join("");
  return `<article class="internship-card">
    <div class="card-head"><div class="company-mark" aria-hidden="true">${escapeHTML(item.company.slice(0,1).toUpperCase())}</div><span class="domain-pill">${escapeHTML(item.domain)}</span></div>
    <h3>${escapeHTML(item.title)}</h3><p class="company-name">${escapeHTML(item.company)}</p>
    <div class="meta-row"><span>⌖ ${escapeHTML(item.location)}</span><span>◷ ${escapeHTML(item.duration)}</span><span>▣ ${escapeHTML(item.work_mode)}</span></div>
    <p class="card-description">${escapeHTML(item.description.slice(0,118))}${item.description.length > 118 ? "…" : ""}</p>
    <div class="skill-list">${skills}</div>
    <div class="card-footer"><span class="stipend">${escapeHTML(item.stipend)}</span><button class="details-button" type="button" data-details="${item.id}" aria-label="View ${escapeHTML(item.title)} details">View details →</button></div>
  </article>`;
}

async function loadInternships() {
  grid.setAttribute("aria-busy", "true");
  grid.innerHTML = "";
  setStatus("Loading opportunities…");
  const params = new URLSearchParams({ page: state.page, limit: state.limit });
  if (state.search) params.set("search", state.search);
  if (state.domain) params.set("domain", state.domain);
  if (state.mode) params.set("mode", state.mode);
  try {
    const result = await api(`/internships?${params}`);
    state.totalPages = result.pagination.totalPages;
    $("#stat-opportunities").textContent = result.pagination.total;
    $("#result-count").textContent = `${result.pagination.total} opportunity${result.pagination.total === 1 ? "" : "ies"} found`;
    if (!result.data.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon" aria-hidden="true">⌕</div><h3>No matching internships</h3><p>Try another keyword or clear the filters to see more opportunities.</p><button class="button button-primary" id="empty-reset" type="button">Clear filters</button></div>`;
      $("#empty-reset").addEventListener("click", resetFilters);
    } else {
      grid.innerHTML = result.data.map(renderCard).join("");
    }
    renderPagination();
    setStatus("");
  } catch (error) {
    setStatus("");
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon" aria-hidden="true">!</div><h3>We couldn't load internships</h3><p>${escapeHTML(error.message)} Check your connection and try again.</p><button class="button button-primary" id="retry-load" type="button">Try again</button></div>`;
    $("#retry-load").addEventListener("click", loadInternships);
    $("#result-count").textContent = "Unable to load results";
    $("#pagination").innerHTML = "";
  } finally { grid.setAttribute("aria-busy", "false"); }
}

function renderPagination() {
  const holder = $("#pagination");
  if (state.totalPages <= 1) { holder.innerHTML = ""; return; }
  let html = `<button class="page-button" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""} aria-label="Previous page">←</button>`;
  for (let page = 1; page <= state.totalPages; page++) {
    html += `<button class="page-button" data-page="${page}" ${page === state.page ? 'aria-current="page"' : ""}>${page}</button>`;
  }
  html += `<button class="page-button" data-page="${state.page + 1}" ${state.page === state.totalPages ? "disabled" : ""} aria-label="Next page">→</button>`;
  holder.innerHTML = html;
}

async function showDetails(id) {
  try {
    const { data } = await api(`/internships/${id}`);
    state.currentInternship = data;
    $("#dialog-content").innerHTML = `
      <h2 class="dialog-title" id="dialog-title">${escapeHTML(data.title)}</h2><p class="dialog-company">${escapeHTML(data.company)} · ${escapeHTML(data.domain)}</p>
      <p class="dialog-description">${escapeHTML(data.description)}</p>
      <div class="dialog-meta"><div><small>Location</small><strong>${escapeHTML(data.location)}</strong></div><div><small>Work mode</small><strong>${escapeHTML(data.work_mode)}</strong></div><div><small>Duration</small><strong>${escapeHTML(data.duration)}</strong></div><div><small>Stipend</small><strong>${escapeHTML(data.stipend)}</strong></div></div>
      <div class="dialog-skills"><h4>Skills you'll use</h4><div class="skill-list">${data.skills.map(s => `<span>${escapeHTML(s)}</span>`).join("")}</div></div>
      <form class="apply-form" id="application-form" novalidate><h3>Quick application</h3>
        <div class="form-grid">
          <div class="form-field"><label for="applicant-name">Full name *</label><input id="applicant-name" name="applicant_name" required minlength="2" autocomplete="name"><span class="form-error" id="err-applicant_name"></span></div>
          <div class="form-field"><label for="applicant-email">Email address *</label><input id="applicant-email" name="applicant_email" type="email" required autocomplete="email"><span class="form-error" id="err-applicant_email"></span></div>
          <div class="form-field full"><label for="portfolio-url">Portfolio URL (optional)</label><input id="portfolio-url" name="portfolio_url" type="url" placeholder="https://yourportfolio.com"><span class="form-error" id="err-portfolio_url"></span></div>
        </div>
        <button class="form-submit" type="submit">Submit application →</button><p class="form-error" id="application-message" role="status"></p>
      </form>`;
    dialog.showModal();
    $("#application-form").addEventListener("submit", submitApplication);
  } catch (error) { showToast(error.message); }
}

async function submitApplication(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button[type=submit]");
  const message = $("#application-message");
  form.querySelectorAll(".form-error").forEach(node => node.textContent = "");
  message.textContent = "";
  const formData = new FormData(form);
  const body = Object.fromEntries(formData.entries());
  button.disabled = true; button.textContent = "Submitting…";
  try {
    const result = await api("/applications", { method: "POST", body: JSON.stringify({ ...body, internship_id: state.currentInternship.id }) });
    message.style.color = "#16845d"; message.textContent = result.message;
    showToast("Application submitted successfully.");
    form.reset();
  } catch (error) {
    message.style.color = "#b42318";
    if (error.details && Object.keys(error.details).length) {
      for (const [field, text] of Object.entries(error.details)) {
        const target = $(`#err-${field}`);
        if (target) target.textContent = text;
      }
    } else message.textContent = error.message;
  } finally { button.disabled = false; button.textContent = "Submit application →"; }
}

function showToast(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function resetFilters() {
  state.page = 1; state.search = ""; state.domain = ""; state.mode = "";
  $("#search-input").value = ""; $("#domain-filter").value = ""; $("#mode-filter").value = "";
  loadInternships();
}

async function loadDomains() {
  const { data } = await api("/internships?limit=50");
  const domains = [...new Set(data.map(item => item.domain))].sort();
  $("#domain-filter").innerHTML = `<option value="">All domains</option>` + domains.map(domain => `<option value="${escapeHTML(domain)}">${escapeHTML(domain)}</option>`).join("");
}

document.addEventListener("click", event => {
  const details = event.target.closest("[data-details]");
  if (details) showDetails(Number(details.dataset.details));
  const pageButton = event.target.closest("[data-page]");
  if (pageButton && !pageButton.disabled) { state.page = Number(pageButton.dataset.page); loadInternships(); }
});
$("#search-input").addEventListener("input", event => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => { state.search = event.target.value.trim(); state.page = 1; loadInternships(); }, 250);
});
$("#domain-filter").addEventListener("change", event => { state.domain = event.target.value; state.page = 1; loadInternships(); });
$("#mode-filter").addEventListener("change", event => { state.mode = event.target.value; state.page = 1; loadInternships(); });
$("#reset-filters").addEventListener("click", resetFilters);
$("#close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
$("#year").textContent = new Date().getFullYear();

(async function start() {
  try { await loadDomains(); } catch { /* Listing loader will display the API error state. */ }
  await loadInternships();
})();
