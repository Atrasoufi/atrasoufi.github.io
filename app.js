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
  let ringEl = avatarEl.parentElement;
  if (!ringEl.classList.contains("avatar-ring")) {
    ringEl = document.createElement("div");
    ringEl.className = "avatar-ring";
    avatarEl.parentNode.insertBefore(ringEl, avatarEl);
    ringEl.appendChild(avatarEl);
  }

  if (profile.avatar) {
    ringEl.hidden = false;
    avatarEl.src = profile.avatar;
    avatarEl.addEventListener(
      "error",
      () => {
        ringEl.hidden = true;
      },
      { once: true }
    );
  } else {
    ringEl.hidden = true;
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
  const lines = [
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
  ];

  codeEl.innerHTML = lines
    .map((line, i) => `<span class="code-line" style="--i: ${i}">${line || " "}</span>`)
    .join("");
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
    <div class="term-cmd">
      <span class="prompt">atra@dev:~$</span>
      <span class="cmd-text">python3 resume.py</span>
    </div>

    <div class="term-block" style="--step: 0">
      <p><span class="term-key">Name:</span> ${escapeHtml(profile.name)} (${escapeHtml(profile.alias)})</p>
      <p><span class="term-key">Role:</span> ${escapeHtml(profile.title)}</p>
      <p><span class="term-key">Handle:</span> ${escapeHtml(profile.handle)}</p>
      <p><span class="term-key">Email:</span> <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a></p>
      <p><span class="term-key">Location:</span> ${escapeHtml(profile.location)}</p>
      <p><span class="term-key">Motto:</span> ${escapeHtml(profile.motto)}</p>
    </div>

    <div class="term-block" style="--step: 1">
      <h2>Education</h2>
      <p>${escapeHtml(edu.degree)} — ${escapeHtml(edu.university)}</p>
    </div>

    <div class="term-block" style="--step: 2">
      <h2>Skills</h2>
      <ul class="skills-list">${skillsHtml}</ul>
    </div>

    <div class="term-block" style="--step: 3">
      <h2>Featured Projects</h2>
      <ul class="projects-list">${projectsHtml}</ul>
    </div>

    <div class="term-block" style="--step: 4">
      <h2>Links</h2>
      <ul>${linksHtml}</ul>
    </div>

    <div class="term-cmd term-footer">
      <span class="prompt">atra@dev:~$</span>
      <span class="cursor" aria-hidden="true"></span>
    </div>
  `;
}

function setupModalEvents() {
  const modal = document.getElementById("profile-modal");
  const card = modal.querySelector(".modal-card");
  const openBtn = document.getElementById("open-card-btn");
  const closeBtn = document.getElementById("close-card-btn");
  let closeTimer = null;

  const openModal = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    card.style.transform = "";
    modal.classList.remove("is-closing");
    modal.hidden = false;
  };

  const closeModal = () => {
    if (modal.hidden || modal.classList.contains("is-closing")) return;
    card.style.transform = "";
    modal.classList.add("is-closing");
    closeTimer = setTimeout(() => {
      modal.hidden = true;
      modal.classList.remove("is-closing");
      closeTimer = null;
    }, 220);
  };

  openBtn.addEventListener("click", openModal);
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
}

function setupInteractiveEffects() {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || reducedMotion) return;

  const workspace = document.querySelector(".workspace");
  workspace.addEventListener("pointermove", (e) => {
    const rect = workspace.getBoundingClientRect();
    workspace.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    workspace.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });

  const card = document.querySelector(".modal-card");
  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 10;
    const rotateX = ((y / rect.height) - 0.5) * -10;
    card.style.setProperty("--card-mx", `${x}px`);
    card.style.setProperty("--card-my", `${y}px`);
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
}

async function init() {
  setupModalEvents();
  setupInteractiveEffects();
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