const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));

const LINK_LABELS = {
  github: "GitHub",
  telegram: "Telegram",
  linkedin: "LinkedIn",
  x: "X",
};

function renderModal(profile) {
  const avatarEl = document.getElementById("modal-avatar");
  if (profile.avatar) {
    avatarEl.src = profile.avatar;
    avatarEl.addEventListener("error", () => {
      avatarEl.hidden = true;
    });
  } else {
    avatarEl.hidden = true;
  }

  document.getElementById("modal-name").textContent = profile.name;
  document.getElementById("modal-alias").textContent = profile.alias
    ? `(${profile.alias})`
    : "";
  document.getElementById("modal-title").textContent = profile.title;
  document.getElementById("modal-handle").textContent = profile.handle;

  const contactEl = document.getElementById("modal-contact");
  const safeEmail = escapeHtml(profile.email);
  const safeLocation = escapeHtml(profile.location);
  contactEl.innerHTML = `<a href="mailto:${safeEmail}">${safeEmail}</a> • ${safeLocation}`;

  const linksEl = document.getElementById("modal-links");
  linksEl.innerHTML = Object.entries(profile.links || {})
    .map(([key, url]) => {
      const label = LINK_LABELS[key] || key;
      return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
    })
    .join("");

  const cvEl = document.getElementById("modal-cv");
  if (profile.cv_url) {
    cvEl.href = profile.cv_url;
  } else {
    cvEl.hidden = true;
  }
}

function renderCode(profile) {
  const codeEl = document.getElementById("code-view");
  codeEl.innerHTML = [
    `<span class="cmt"># ${escapeHtml(profile.name)} (${escapeHtml(profile.alias)}) — Backend Developer</span>`,
    `<span class="cmt"># Location: ${escapeHtml(profile.location)}</span>`,
    `<span class="cmt"># Email: ${escapeHtml(profile.email)}</span>`,
    ``,
    `<span class="kw">import</span> json`,
    ``,
    ``,
    `<span class="kw">class</span> <span class="cls">BackendDeveloper</span>:`,
    `    <span class="kw">def</span> <span class="fn">__init__</span>(self, profile: dict):`,
    `        self.profile = profile`,
    ``,
    `    <span class="kw">def</span> <span class="fn">about</span>(self) -> <span class="kw">None</span>:`,
    `        p = self.profile`,
    `        <span class="fn">print</span>(<span class="str">f"Name: {p['name']} ({p['alias']})"</span>)`,
    `        <span class="fn">print</span>(<span class="str">f"Role: {p['title']}"</span>)`,
    `        <span class="fn">print</span>(<span class="str">f"Handle: {p['handle']}"</span>)`,
    `        <span class="fn">print</span>(<span class="str">f"Email: {p['email']}"</span>)`,
    `        <span class="fn">print</span>(<span class="str">f"Location: {p['location']}"</span>)`,
    `        <span class="fn">print</span>(<span class="str">f"Motto: {p['motto']}"</span>)`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nEducation:"</span>)`,
    `        edu = p[<span class="str">"education"</span>]`,
    `        <span class="fn">print</span>(<span class="str">f"  {edu['degree']} — {edu['university']}"</span>)`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nSkills:"</span>)`,
    `        <span class="kw">for</span> skill <span class="kw">in</span> p[<span class="str">"skills"</span>]:`,
    `            <span class="fn">print</span>(<span class="str">f"  • {skill}"</span>)`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nFeatured Projects:"</span>)`,
    `        <span class="kw">for</span> proj <span class="kw">in</span> p[<span class="str">"featured_projects"</span>]:`,
    `            <span class="fn">print</span>(<span class="str">f"  • {proj['name']} ({proj['role']})"</span>)`,
    `            <span class="fn">print</span>(<span class="str">f"    {proj['summary']}"</span>)`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nLinks:"</span>)`,
    `        <span class="kw">for</span> label, url <span class="kw">in</span> p[<span class="str">"links"</span>].items():`,
    `            <span class="fn">print</span>(<span class="str">f"  • {label}: {url}"</span>)`,
    ``,
    ``,
    `<span class="kw">if</span> __name__ == <span class="str">"__main__"</span>:`,
    `    <span class="kw">with</span> <span class="fn">open</span>(<span class="str">"profile.json"</span>, encoding=<span class="str">"utf-8"</span>) <span class="kw">as</span> f:`,
    `        profile = json.load(f)`,
    ``,
    `    atra = <span class="cls">BackendDeveloper</span>(profile)`,
    `    atra.about()`,
  ].join("\n");
}

function renderTerminal(profile) {
  const terminalEl = document.getElementById("terminal-view");
  const skillsHtml = (profile.skills || [])
    .map((skill) => `<li>${escapeHtml(skill)}</li>`)
    .join("");

  const projectsHtml = (profile.featured_projects || [])
    .map(
      (proj) =>
        `<li>
          <a href="${escapeHtml(proj.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.name)}</a>
          <span class="muted">(${escapeHtml(proj.role)})</span>
          <div class="proj-summary">${escapeHtml(proj.summary)}</div>
        </li>`
    )
    .join("");

  const linksHtml = Object.entries(profile.links || {})
    .map(([key, url]) => {
      const label = LINK_LABELS[key] || key;
      return `<li>${escapeHtml(label)}: <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a></li>`;
    })
    .join("");

  const edu = profile.education || {};
  terminalEl.innerHTML = `
    <div class="term-block">
      <p><span class="term-key">Name:</span> ${escapeHtml(profile.name)} (${escapeHtml(profile.alias)})</p>
      <p><span class="term-key">Role:</span> ${escapeHtml(profile.title)}</p>
      <p><span class="term-key">Handle:</span> ${escapeHtml(profile.handle)}</p>
      <p><span class="term-key">Email:</span> <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a></p>
      <p><span class="term-key">Location:</span> ${escapeHtml(profile.location)}</p>
      <p><span class="term-key">Motto:</span> ${escapeHtml(profile.motto)}</p>
    </div>

    <div class="term-block">
      <h2>Education:</h2>
      <p>${escapeHtml(edu.degree)} — ${escapeHtml(edu.university)}</p>
    </div>

    <div class="term-block">
      <h2>Skills:</h2>
      <ul>${skillsHtml}</ul>
    </div>

    <div class="term-block">
      <h2>Featured Projects:</h2>
      <ul>${projectsHtml}</ul>
    </div>

    <div class="term-block">
      <h2>Links:</h2>
      <ul>${linksHtml}</ul>
    </div>
  `;
}

function setupModalEvents() {
  const modal = document.getElementById("profile-modal");
  const openBtn = document.getElementById("open-card-btn");
  const closeBtn = document.getElementById("close-card-btn");

  openBtn.addEventListener("click", () => {
    modal.hidden = false;
  });

  closeBtn.addEventListener("click", () => {
    modal.hidden = true;
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.hidden = true;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") modal.hidden = true;
  });
}

async function init() {
  setupModalEvents();
  try {
    const response = await fetch("profile.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const profile = await response.json();
    renderModal(profile);
    renderCode(profile);
    renderTerminal(profile);
  } catch (error) {
    document.getElementById("terminal-view").textContent =
      `Failed to load profile.json (${error.message}). Run a local server (python3 -m http.server 8000) when testing locally.`;
  }
}

init();