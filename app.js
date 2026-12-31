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
  linkedin: "LinkedIn",
  x: "X",
  threads: "Threads",
  telegram: "Telegram",
};

let currentProfile = null;
const copyTimers = new WeakMap();

function formatLinkText(url) {
  return String(url ?? "")
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/$/, "");
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function setupCopyEvents() {
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-copy-email]");
    if (!btn || !currentProfile?.email) return;

    const originalLabel = btn.dataset.originalLabel || btn.textContent.trim();
    btn.dataset.originalLabel = originalLabel;

    const ok = await copyText(currentProfile.email);
    btn.textContent = ok ? "Copied!" : "Copy failed";
    btn.classList.toggle("is-copied", ok);

    const prevTimer = copyTimers.get(btn);
    if (prevTimer) clearTimeout(prevTimer);
    copyTimers.set(
      btn,
      setTimeout(() => {
        btn.textContent = originalLabel;
        btn.classList.remove("is-copied");
      }, 1800)
    );
  });
}

function renderModal(profile) {
  const ringEl = document.getElementById("avatar-ring");
  const avatarEl = document.getElementById("modal-avatar");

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

  const safeEmail = escapeHtml(profile.email);
  const safeLocation = escapeHtml(profile.location);
  document.getElementById("modal-contact").innerHTML = `
    <div class="contact-email-line">
      <a href="mailto:${safeEmail}">${safeEmail}</a>
      <button type="button" class="copy-btn" data-copy-email aria-label="Copy email address">Copy Email</button>
    </div>
    <div>${safeLocation}</div>
  `;

  document.getElementById("modal-links").innerHTML = Object.entries(profile.links || {})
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
    `        <span class="fn">print</span>(<span class="str">"\\nSummary:"</span>)`,
    `        <span class="fn">print</span>(p[<span class="str">"summary"</span>])`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nSkills:"</span>)`,
    `        <span class="kw">for</span> group <span class="kw">in</span> p[<span class="str">"skills"</span>]:`,
    `            <span class="fn">print</span>(<span class="str">f"  [{group['category']}]"</span>)`,
    `            <span class="fn">print</span>(<span class="str">"   "</span>, <span class="str">", "</span>.join(group[<span class="str">"items"</span>]))`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nFeatured Projects:"</span>)`,
    `        <span class="kw">for</span> proj <span class="kw">in</span> p[<span class="str">"featured_projects"</span>]:`,
    `            <span class="fn">print</span>(<span class="str">f"  • {proj['name']} — {proj['role']} ({proj['period']})"</span>)`,
    `            <span class="fn">print</span>(<span class="str">f"    {proj['summary']}"</span>)`,
    ``,
    `        edu = p[<span class="str">"education"</span>]`,
    `        <span class="fn">print</span>(<span class="str">f"\\nEducation: {edu['degree']} — {edu['university']} ({edu['period']})"</span>)`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nCertifications:"</span>)`,
    `        <span class="kw">for</span> cert <span class="kw">in</span> p[<span class="str">"certifications"</span>]:`,
    `            <span class="fn">print</span>(<span class="str">f"  • {cert}"</span>)`,
    ``,
    `        <span class="fn">print</span>(<span class="str">"\\nLanguages:"</span>, <span class="str">", "</span>.join(p[<span class="str">"languages"</span>]))`,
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

function renderSkillsHtml(skills) {
  if (!Array.isArray(skills) || !skills.length) return "";

  if (typeof skills[0] === "string") {
    return `<ul class="skills-list">${skills.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>`;
  }

  return `<div class="skill-groups">${skills
    .map(
      (group) => `
        <div class="skill-group">
          <div class="skill-cat">${escapeHtml(group.category)}</div>
          <ul class="skills-list">${(group.items || [])
            .map((item) => `<li>${escapeHtml(item)}</li>`)
            .join("")}</ul>
        </div>`
    )
    .join("")}</div>`;
}

function renderTerminal(profile) {
  const terminalEl = document.getElementById("terminal-view");

  const projectsHtml = (profile.featured_projects || [])
    .map((proj) => {
      const titleHtml = proj.url
        ? `<a href="${escapeHtml(proj.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.name)}</a>`
        : `<span class="proj-name">${escapeHtml(proj.name)}</span>`;

      const stackHtml = (proj.stack || []).length
        ? `<div class="stack-tags">${proj.stack.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}</div>`
        : "";

      return `
        <li>
          <div class="proj-head">
            ${titleHtml}
            <span class="muted">${escapeHtml(proj.period || "")}</span>
          </div>
          <div class="proj-role">${escapeHtml(proj.role || "")}</div>
          <div class="proj-summary">${escapeHtml(proj.summary || "")}</div>
          ${stackHtml}
        </li>`;
    })
    .join("");

  const edu = profile.education || {};
  const courseworkHtml = (edu.coursework || []).length
    ? `<div class="proj-summary">Coursework: ${escapeHtml(edu.coursework.join(", "))}</div>`
    : "";

  const certsHtml = (profile.certifications || [])
    .map((cert) => `<li>${escapeHtml(cert)}</li>`)
    .join("");

  const langsHtml = (profile.languages || [])
    .map((lang) => `<li>${escapeHtml(lang)}</li>`)
    .join("");

  const linksHtml = Object.entries(profile.links || {})
    .map(([key, url]) => {
      const label = LINK_LABELS[key] || key;
      return `<li><span class="link-label">${escapeHtml(label)}:</span> <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(formatLinkText(url))}</a></li>`;
    })
    .join("");

  const safeEmail = escapeHtml(profile.email);
  terminalEl.innerHTML = `
    <div class="term-cmd">
      <span class="prompt">atra@dev:~$</span>
      <span class="cmd-text">python3 resume.py</span>
    </div>

    <div class="term-block" style="--step: 0">
      <p><span class="term-key">Name:</span> ${escapeHtml(profile.name)} (${escapeHtml(profile.alias)})</p>
      <p><span class="term-key">Role:</span> ${escapeHtml(profile.title)}</p>
      <p><span class="term-key">Handle:</span> ${escapeHtml(profile.handle)}</p>
      <p class="email-row">
        <span class="term-key">Email:</span>
        <a href="mailto:${safeEmail}">${safeEmail}</a>
        <button type="button" class="copy-btn" data-copy-email aria-label="Copy email address">Copy</button>
      </p>
      <p><span class="term-key">Location:</span> ${escapeHtml(profile.location)}</p>
      <p><span class="term-key">Motto:</span> ${escapeHtml(profile.motto)}</p>
    </div>

    <div class="term-block" style="--step: 1">
      <h2>Summary</h2>
      <p class="term-summary">${escapeHtml(profile.summary)}</p>
    </div>

    <div class="term-block" style="--step: 2">
      <h2>Skills</h2>
      ${renderSkillsHtml(profile.skills)}
    </div>

    <div class="term-block" style="--step: 3">
      <h2>Featured Projects</h2>
      <ul class="projects-list">${projectsHtml}</ul>
    </div>

    <div class="term-block" style="--step: 4">
      <h2>Education</h2>
      <p><strong>${escapeHtml(edu.degree)}</strong></p>
      <p class="muted">${escapeHtml(edu.university)} (${escapeHtml(edu.period || "")})</p>
      ${courseworkHtml}
    </div>

    <div class="term-block" style="--step: 5">
      <h2>Certifications</h2>
      <ul>${certsHtml}</ul>
    </div>

    <div class="term-block" style="--step: 6">
      <h2>Languages</h2>
      <ul class="skills-list">${langsHtml}</ul>
    </div>

    <div class="term-block" style="--step: 7">
      <h2>Links</h2>
      <ul class="links-list">${linksHtml}</ul>
    </div>

    <div class="term-cmd term-footer">
      <span class="prompt">atra@dev:~$</span>
      <span class="cursor" aria-hidden="true"></span>
    </div>
  `;
}

function setupRunButton() {
  const runBtn = document.getElementById("run-btn");
  const terminalEl = document.getElementById("terminal-view");
  const terminalPanel = document.querySelector(".terminal-panel");

  runBtn.addEventListener("click", () => {
    if (!currentProfile) return;
    terminalEl.innerHTML = "";
    void terminalEl.offsetWidth;
    renderTerminal(currentProfile);

    if (window.innerWidth <= 900) {
      terminalPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

function setupCodeScrollSync() {
  const codePre = document.querySelector(".code-panel pre");
  let frame = 0;
  const sync = () => {
    frame = 0;
    if (window.innerWidth <= 900 || codePre.matches(":hover")) return;
    const maxPageScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxPageScroll > 0 ? window.scrollY / maxPageScroll : 0;
    const maxCodeScroll = codePre.scrollHeight - codePre.clientHeight;
    codePre.scrollTop = Math.max(0, maxCodeScroll * Math.min(1, Math.max(0, ratio)));
  };
  window.addEventListener("scroll", () => {
    if (!frame) frame = window.requestAnimationFrame(sync);
  }, { passive: true });
  window.addEventListener("resize", sync, { passive: true });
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
    }, 200);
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
    const rotateY = ((x / rect.width) - 0.5) * 7;
    const rotateX = ((y / rect.height) - 0.5) * -7;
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
  setupCopyEvents();
  setupRunButton();
  setupInteractiveEffects();
  setupCodeScrollSync();

  try {
    const response = await fetch("profile.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    currentProfile = await response.json();
    renderModal(currentProfile);
    renderCode(currentProfile);
    renderTerminal(currentProfile);
    document.getElementById("run-btn").disabled = false;
  } catch (error) {
    document.getElementById("terminal-view").textContent =
      `Failed to load profile.json (${error.message}). Run a local server (python3 -m http.server 8000) when testing locally.`;
  }
}

init();
