// The Hive Chrome Extension — Popup Script

const DEFAULT_URL = "https://the-hive-iota.vercel.app";

// Load saved settings on open
document.addEventListener("DOMContentLoaded", async () => {
  const { hive_url } = await chrome.storage.local.get("hive_url");
  if (hive_url) document.getElementById("hive-url").value = hive_url;

  // Pre-fill title from selected text on current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection()?.toString()?.trim(),
    }).then((results) => {
      const selected = results?.[0]?.result;
      if (selected && selected.length > 5 && selected.length < 200) {
        document.getElementById("task-title").value = selected.slice(0, 120);
      }
    }).catch(() => {});
  }
});

function showTab(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach((t) => t.classList.remove("active"));
  document.getElementById(`tab-${name}`).classList.add("active");
  event.target.classList.add("active");
}

async function submitTask() {
  const title = document.getElementById("task-title").value.trim();
  const description = document.getElementById("task-desc").value.trim();
  const team = document.getElementById("task-team").value;

  if (!title) {
    showStatus("Please enter a task title", "error");
    return;
  }

  const btn = document.getElementById("submit-btn");
  btn.disabled = true;
  btn.textContent = "Sending...";

  const { hive_url } = await chrome.storage.local.get("hive_url");
  const baseUrl = hive_url || DEFAULT_URL;

  try {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || title,
        team,
        priority: 7,
        source: "chrome_extension",
      }),
    });

    if (res.ok) {
      const data = await res.json();
      showStatus(`✅ Sent to ${data.agentId || "Hivemind"}!`, "success");
      document.getElementById("task-title").value = "";
      document.getElementById("task-desc").value = "";
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (e) {
    showStatus(`❌ Failed: ${e.message}`, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Send to The Hive 🐝";
  }
}

function showStatus(msg, type) {
  const el = document.getElementById("status-msg");
  el.textContent = msg;
  el.className = `status ${type}`;
  if (type === "success") setTimeout(() => el.className = "status", 3000);
}

async function saveSettings() {
  const url = document.getElementById("hive-url").value.trim();
  if (url) {
    await chrome.storage.local.set({ hive_url: url });
    showStatus("✅ Saved!", "success");
  }
}

async function openDashboard() {
  const { hive_url } = await chrome.storage.local.get("hive_url");
  const url = hive_url || DEFAULT_URL;
  chrome.tabs.create({ url });
}
