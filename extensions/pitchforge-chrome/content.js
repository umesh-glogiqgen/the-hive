// PitchForge - Content Script
// Runs on Upwork, Fiverr, Freelancer.com
// Features: 1) Auto job detection + match score badge
//           2) Right-click → generate proposal overlay

// ── Inject matcher script ─────────────────────────────────────────────────────
// (matcher.js is declared in manifest content_scripts so it loads first)

let overlayVisible = false;
let badgeInjected  = false;
let currentJobText = "";

// ── 1. AUTO JOB DETECTION ────────────────────────────────────────────────────

// Upwork job page selectors (tries multiple, uses first that works)
const JOB_DESC_SELECTORS = [
  "[data-test='description']",
  "[data-test='JobDescription']",
  ".job-description",
  ".air3-card-section .break",
  ".description",
  "section[data-cy='job-description']",
  ".job-details-content",
  ".text-body-sm",
];

const JOB_TITLE_SELECTORS = [
  "h1[data-test='job-title']",
  "h1",
  "[data-test='jobTitle']",
  ".job-title",
];

function readJobFromPage() {
  // Try each selector for description
  for (const sel of JOB_DESC_SELECTORS) {
    const el = document.querySelector(sel);
    if (el && el.innerText && el.innerText.trim().length > 80) {
      return el.innerText.trim();
    }
  }

  // Fallback: grab biggest text block on page
  const candidates = Array.from(document.querySelectorAll("p, div, section"))
    .filter(el => el.innerText && el.innerText.trim().length > 200)
    .sort((a, b) => b.innerText.length - a.innerText.length);

  return candidates[0]?.innerText?.trim() || "";
}

function readJobTitle() {
  for (const sel of JOB_TITLE_SELECTORS) {
    const el = document.querySelector(sel);
    if (el && el.innerText && el.innerText.trim().length > 3) {
      return el.innerText.trim();
    }
  }
  return document.title || "This Job";
}

// Detect if this is a job page
function isJobPage() {
  const url = window.location.href;
  return (
    url.includes("/jobs/") ||
    url.includes("/job/") ||
    url.includes("/freelance-jobs/") ||
    url.includes("jobs~") ||
    url.includes("/projects/")
  );
}

// Try to inject score badge once the job description loads
function tryInjectBadge() {
  if (badgeInjected) return;
  if (!isJobPage()) return;

  const jobText = readJobFromPage();
  if (!jobText || jobText.length < 80) return;

  currentJobText = jobText;
  badgeInjected = true;

  // Load profile and calculate score
  chrome.storage.local.get(["pitchforge_profile"], (result) => {
    const profile = result.pitchforge_profile;
    injectScoreBadge(jobText, profile);
  });
}

// MutationObserver to wait for dynamic content
const observer = new MutationObserver(() => {
  if (!badgeInjected) tryInjectBadge();
});

observer.observe(document.body, { childList: true, subtree: true });

// Also try immediately + after short delay
tryInjectBadge();
setTimeout(tryInjectBadge, 1500);
setTimeout(tryInjectBadge, 3000);

// ── 2. SCORE BADGE ───────────────────────────────────────────────────────────

function injectScoreBadge(jobText, profile) {
  // Remove existing badge
  document.getElementById("pf-score-badge")?.remove();
  document.getElementById("pf-score-panel")?.remove();

  if (!profile || !profile.skills) {
    injectSetupBadge();
    return;
  }

  const result   = calculateMatchScore(jobText, profile);
  const { label, color } = getScoreLabel(result.score);
  const circumference = 2 * Math.PI * 18; // radius = 18
  const offset = circumference - (result.score / 100) * circumference;

  // ── Badge HTML ─────────────────────────────────────────────────────────────
  const badge = document.createElement("div");
  badge.id = "pf-score-badge";
  badge.innerHTML = `
    <div class="pf-badge-inner">
      <div class="pf-badge-ring">
        <svg width="42" height="42" viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="18" fill="none" stroke="#23232a" stroke-width="4"/>
          <circle cx="21" cy="21" r="18" fill="none"
            stroke="${color}" stroke-width="4"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"
            stroke-linecap="round"/>
        </svg>
        <div class="pf-badge-percent">${result.score}%</div>
      </div>
      <div class="pf-badge-text">
        <span class="pf-badge-label">Job Match</span>
        <span class="pf-badge-status" style="color: ${color}">${label}</span>
      </div>
      <span class="pf-badge-logo">🎯</span>
    </div>
  `;
  document.body.appendChild(badge);

  // ── Score Panel HTML ───────────────────────────────────────────────────────
  const bigCircumference = 2 * Math.PI * 35;
  const bigOffset = bigCircumference - (result.score / 100) * bigCircumference;

  const matchedHTML = result.matched.length
    ? result.matched.map(s => `<span class="pf-skill-tag pf-skill-matched">${s}</span>`).join("")
    : `<span class="pf-no-skills">No specific skills detected</span>`;

  const missingHTML = result.missing.length
    ? result.missing.map(s => `<span class="pf-skill-tag pf-skill-missing">${s}</span>`).join("")
    : `<span class="pf-no-skills">None — you match everything!</span>`;

  const panel = document.createElement("div");
  panel.id = "pf-score-panel";
  panel.innerHTML = `
    <div class="pf-panel-header">
      <div class="pf-panel-title">🎯 PitchForge Match Score</div>
      <button class="pf-panel-close" id="pf-panel-close">✕</button>
    </div>

    <div class="pf-panel-score-section">
      <div class="pf-big-ring">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="35" fill="none" stroke="#23232a" stroke-width="6"/>
          <circle cx="40" cy="40" r="35" fill="none"
            stroke="${color}" stroke-width="6"
            stroke-dasharray="${bigCircumference}"
            stroke-dashoffset="${bigOffset}"
            stroke-linecap="round"/>
        </svg>
        <div class="pf-big-percent">${result.score}%</div>
      </div>
      <div class="pf-score-details">
        <div class="pf-score-verdict" style="color: ${color}">${label}</div>
        <div class="pf-score-subtitle">
          ${result.matched.length} of ${result.jobSkills.length} job skills match your profile
        </div>
      </div>
    </div>

    <div class="pf-panel-skills">
      <div class="pf-skills-group">
        <div class="pf-skills-title">✅ Matched Skills</div>
        <div class="pf-skills-list">${matchedHTML}</div>
      </div>
      <div class="pf-skills-group">
        <div class="pf-skills-title">⚠️ Missing Skills</div>
        <div class="pf-skills-list">${missingHTML}</div>
      </div>
    </div>

    <div class="pf-panel-actions">
      <button class="pf-btn pf-btn-primary" id="pf-generate-btn">Generate Proposal</button>
      <button class="pf-btn pf-btn-secondary" id="pf-close-panel-btn">Close</button>
    </div>
  `;
  document.body.appendChild(panel);

  // ── Events ─────────────────────────────────────────────────────────────────
  badge.addEventListener("click", togglePanel);
  document.getElementById("pf-panel-close").addEventListener("click", () => {
    panel.style.display = "none";
  });
  document.getElementById("pf-close-panel-btn").addEventListener("click", () => {
    panel.style.display = "none";
  });
  document.getElementById("pf-generate-btn").addEventListener("click", () => {
    panel.style.display = "none";
    showProposalOverlay(jobText);
  });
}

function togglePanel() {
  const panel = document.getElementById("pf-score-panel");
  if (!panel) return;
  panel.style.display = panel.style.display === "none" ? "block" : "none";
}

// No profile set yet — show setup badge
function injectSetupBadge() {
  const badge = document.createElement("div");
  badge.id = "pf-score-badge";
  badge.innerHTML = `
    <div class="pf-badge-inner">
      <span class="pf-badge-logo">🎯</span>
      <div class="pf-badge-text">
        <span class="pf-badge-label">PitchForge</span>
        <span class="pf-badge-setup">Set up profile →</span>
      </div>
    </div>
  `;
  badge.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "openPopup" });
  });
  document.body.appendChild(badge);
}

// ── 3. PROPOSAL OVERLAY (existing feature, kept intact) ──────────────────────

// Listen for messages from background script (right-click menu)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "showOverlay") {
    showProposalOverlay(request.jobDescription);
  }
});

function showProposalOverlay(jobDescription) {
  if (overlayVisible) return;
  overlayVisible = true;

  const overlay = document.createElement("div");
  overlay.id = "pitchforge-overlay";
  overlay.innerHTML = `
    <div class="pitchforge-modal">
      <div class="pitchforge-header">
        <h2>🎯 PitchForge</h2>
        <button class="pitchforge-close" id="pitchforge-close">✕</button>
      </div>

      <div class="pitchforge-body">
        <div class="pitchforge-section">
          <label>Job Description (${jobDescription.length} chars)</label>
          <div class="pitchforge-job-preview">${jobDescription.substring(0, 200)}${jobDescription.length > 200 ? "..." : ""}</div>
        </div>

        <div class="pitchforge-section">
          <label>Your Bio</label>
          <textarea id="pitchforge-bio" placeholder="Paste your freelancer bio here..." rows="3"></textarea>
        </div>

        <div class="pitchforge-credits">
          Credits: <span id="pitchforge-credits-count">-</span>
        </div>

        <button id="pitchforge-generate" class="pitchforge-btn-primary">Generate Proposal 🚀</button>

        <div id="pitchforge-result" class="pitchforge-result" style="display:none;">
          <label>Generated Proposal</label>
          <div id="pitchforge-proposal" class="pitchforge-proposal"></div>
          <div class="pitchforge-actions">
            <button id="pitchforge-copy" class="pitchforge-btn-success">Copy to Clipboard</button>
            <button id="pitchforge-new" class="pitchforge-btn-secondary">Generate New</button>
          </div>
        </div>

        <div id="pitchforge-error" class="pitchforge-error" style="display:none;"></div>
        <div id="pitchforge-loading" class="pitchforge-loading" style="display:none;">
          <span class="pitchforge-spinner">⚙️</span> Generating proposal...
        </div>
      </div>

      <div class="pitchforge-footer">
        <a href="http://localhost:3000/pitch" target="_blank">Buy More Credits</a>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Load saved bio
  chrome.storage.local.get(["pitchforge_bio", "pitchforge_profile"], (result) => {
    if (result.pitchforge_bio) {
      document.getElementById("pitchforge-bio").value = result.pitchforge_bio;
    } else if (result.pitchforge_profile?.bio) {
      document.getElementById("pitchforge-bio").value = result.pitchforge_profile.bio;
    }
  });

  updateCreditsDisplay();

  document.getElementById("pitchforge-close").addEventListener("click", closeOverlay);
  document.getElementById("pitchforge-generate").addEventListener("click", () => {
    generateProposal(jobDescription);
  });
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeOverlay();
  });
}

function closeOverlay() {
  document.getElementById("pitchforge-overlay")?.remove();
  overlayVisible = false;
}

function updateCreditsDisplay() {
  chrome.runtime.sendMessage({ action: "getCredits" }, (response) => {
    const el = document.getElementById("pitchforge-credits-count");
    if (el) el.textContent = response?.credits ?? 0;
  });
}

function generateProposal(jobDescription) {
  const bio = document.getElementById("pitchforge-bio").value.trim();
  const errorEl   = document.getElementById("pitchforge-error");
  const loadingEl = document.getElementById("pitchforge-loading");
  const resultEl  = document.getElementById("pitchforge-result");

  errorEl.style.display  = "none";
  resultEl.style.display = "none";

  if (!bio || bio.length < 30) {
    errorEl.textContent    = "Please enter your bio (at least 30 characters)";
    errorEl.style.display  = "block";
    return;
  }

  chrome.storage.local.set({ pitchforge_bio: bio });

  chrome.runtime.sendMessage({ action: "getCredits" }, (response) => {
    const tokens = response?.tokens || [];
    if (tokens.length === 0) {
      errorEl.textContent   = "No credits remaining. Click 'Buy More Credits' below.";
      errorEl.style.display = "block";
      return;
    }

    loadingEl.style.display = "block";

    chrome.runtime.sendMessage({
      action: "generateProposal",
      jobDescription,
      bio,
      creditToken: tokens[0],
    }, (result) => {
      loadingEl.style.display = "none";

      if (result?.error) {
        errorEl.textContent   = result.error;
        errorEl.style.display = "block";
        return;
      }

      chrome.runtime.sendMessage({ action: "consumeCredit" }, () => updateCreditsDisplay());

      document.getElementById("pitchforge-proposal").textContent = result.proposal;
      resultEl.style.display = "block";

      document.getElementById("pitchforge-copy").addEventListener("click", () => {
        navigator.clipboard.writeText(result.proposal);
        const btn = document.getElementById("pitchforge-copy");
        btn.textContent = "✓ Copied!";
        setTimeout(() => (btn.textContent = "Copy to Clipboard"), 2000);
      });

      document.getElementById("pitchforge-new").addEventListener("click", () => {
        resultEl.style.display = "none";
        generateProposal(jobDescription);
      });
    });
  });
}