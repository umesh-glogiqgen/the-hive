// PitchForge - Popup Script

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  loadCredits();
  loadProfile();

  document.getElementById("sync-credits").addEventListener("click", syncCredits);
  document.getElementById("save-profile").addEventListener("click", saveProfile);
});

// ── Tab switching ─────────────────────────────────────────────────────────────
function initTabs() {
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById("tab-" + tab.dataset.tab).classList.add("active");
    });
  });
}

// ── Credits ───────────────────────────────────────────────────────────────────
function loadCredits() {
  chrome.storage.local.get(["pitch_credits"], (result) => {
    const tokens = result.pitch_credits || [];
    document.getElementById("credits-count").textContent = tokens.length;
  });
}

async function syncCredits() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes("localhost:3000/pitch")) {
      alert("Please open http://localhost:3000/pitch first, then click sync.");
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => localStorage.getItem("pitch_credits"),
    });

    const raw = results?.[0]?.result;
    if (!raw) {
      alert("No credits found on the web app. Buy credits first.");
      return;
    }

    const credits = JSON.parse(raw);
    chrome.storage.local.set({ pitch_credits: credits }, () => {
      loadCredits();
      alert(`Synced ${credits.length} credits!`);
    });
  } catch (err) {
    console.error(err);
    alert("Sync failed. Open http://localhost:3000/pitch and try again.");
  }
}

// ── Profile ───────────────────────────────────────────────────────────────────
function loadProfile() {
  chrome.storage.local.get(["pitchforge_profile"], (result) => {
    const p = result.pitchforge_profile;
    if (!p) return;

    if (p.title)           document.getElementById("p-title").value = p.title;
    if (p.skills)          document.getElementById("p-skills").value = p.skills;
    if (p.experienceLevel) document.getElementById("p-exp").value = p.experienceLevel;
    if (p.bio)             document.getElementById("p-bio").value = p.bio;
  });
}

function saveProfile() {
  const profile = {
    title:           document.getElementById("p-title").value.trim(),
    skills:          document.getElementById("p-skills").value.trim(),
    experienceLevel: document.getElementById("p-exp").value,
    bio:             document.getElementById("p-bio").value.trim(),
  };

  if (!profile.skills) {
    alert("Please enter at least a few skills so we can calculate your match score.");
    return;
  }

  chrome.storage.local.set({ pitchforge_profile: profile }, () => {
    const successEl = document.getElementById("save-success");
    successEl.style.display = "block";
    setTimeout(() => (successEl.style.display = "none"), 3000);
  });
}