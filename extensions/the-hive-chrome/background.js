// The Hive Chrome Extension — Background Service Worker
// PitchForge pattern: context menu → API call → notification

const HIVE_URL_KEY = "hive_url";
const DEFAULT_HIVE_URL = "https://the-hive-iota.vercel.app";

// ── Context Menus ──────────────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    // Main menu
    chrome.contextMenus.create({
      id: "hive-main",
      title: "Send to The Hive 🐝",
      contexts: ["selection", "page"],
    });

    // Sub-menus for each team
    chrome.contextMenus.create({
      id: "hive-content",
      parentId: "hive-main",
      title: "✍️  Content Team (write/post/design)",
      contexts: ["selection", "page"],
    });
    chrome.contextMenus.create({
      id: "hive-dev",
      parentId: "hive-main",
      title: "💻 Dev Team (build/code/deploy)",
      contexts: ["selection", "page"],
    });
    chrome.contextMenus.create({
      id: "hive-research",
      parentId: "hive-main",
      title: "🔍 Research Team (analyze/discover)",
      contexts: ["selection", "page"],
    });
    chrome.contextMenus.create({
      id: "hive-business",
      parentId: "hive-main",
      title: "💼 Business Team (propose/sell/find jobs)",
      contexts: ["selection", "page"],
    });
    chrome.contextMenus.create({
      id: "hive-auto",
      parentId: "hive-main",
      title: "🤖 Auto-route (Hivemind decides)",
      contexts: ["selection", "page"],
    });

    // Quick actions
    chrome.contextMenus.create({
      id: "hive-separator",
      parentId: "hive-main",
      type: "separator",
      contexts: ["selection"],
    });
    chrome.contextMenus.create({
      id: "hive-job",
      parentId: "hive-main",
      title: "🎯 This is a job posting — write proposal",
      contexts: ["selection", "page"],
    });
    chrome.contextMenus.create({
      id: "hive-research-page",
      parentId: "hive-main",
      title: "📰 Research this page/topic",
      contexts: ["page"],
    });
  });
});

// ── Context Menu Click Handler ─────────────────────────────────────────────────

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const { data: { hive_url } } = await chrome.storage.local.get("hive_url").catch(() => ({ data: {} }));
  const baseUrl = hive_url || DEFAULT_HIVE_URL;

  const selectedText = info.selectionText || "";
  const pageUrl = tab?.url || "";
  const pageTitle = tab?.title || "";

  let title = "";
  let description = "";
  let team = "auto";

  switch (info.menuItemId) {
    case "hive-content":
      title = selectedText
        ? `Content task: ${selectedText.slice(0, 60)}`
        : `Create content about: ${pageTitle}`;
      description = selectedText || `Create engaging content about the page: ${pageTitle} (${pageUrl})`;
      team = "content";
      break;

    case "hive-dev":
      title = selectedText
        ? `Build: ${selectedText.slice(0, 60)}`
        : `Build project from: ${pageTitle}`;
      description = selectedText || `Build a project inspired by: ${pageTitle} (${pageUrl})`;
      team = "dev";
      break;

    case "hive-research":
      title = `Research: ${selectedText.slice(0, 60) || pageTitle}`;
      description = selectedText || `Research and analyze: ${pageTitle} (${pageUrl})`;
      team = "research";
      break;

    case "hive-business":
      title = `Business task: ${selectedText.slice(0, 60) || pageTitle}`;
      description = selectedText || `Find business opportunities related to: ${pageTitle} (${pageUrl})`;
      team = "business";
      break;

    case "hive-job":
      title = `Proposal for: ${pageTitle.slice(0, 80)}`;
      description = `FREELANCE JOB POSTING — Write a winning proposal.\n\nJob details:\n${selectedText || pageTitle}\n\nSource: ${pageUrl}\n\nWrite a compelling proposal that highlights our AI-powered development, fast delivery, and modern design skills.`;
      team = "business";
      break;

    case "hive-research-page":
      title = `Research: ${pageTitle.slice(0, 60)}`;
      description = `Research and summarize this page:\nTitle: ${pageTitle}\nURL: ${pageUrl}\n\nFind key insights, statistics, trends, and actionable takeaways.`;
      team = "research";
      break;

    case "hive-auto":
    default:
      title = selectedText
        ? selectedText.slice(0, 100)
        : `Task from: ${pageTitle.slice(0, 60)}`;
      description = selectedText || `Task from page: ${pageTitle} (${pageUrl})`;
      team = "auto";
  }

  await submitTask(baseUrl, title, description, team, tab);
});

// ── Task Submission ────────────────────────────────────────────────────────────

async function submitTask(baseUrl, title, description, team, tab) {
  try {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, team, priority: 7, source: "chrome_extension" }),
    });

    if (res.ok) {
      const data = await res.json();
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon48.png",
        title: "✅ Task sent to The Hive!",
        message: `"${title.slice(0, 50)}" assigned to ${data.agentId || "an agent"}`,
      });

      // Send message to content script to show confirmation
      if (tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
          type: "TASK_SUBMITTED",
          title,
          agentId: data.agentId || "hivemind",
        }).catch(() => {});
      }
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (e) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: "❌ Failed to send task",
      message: `Error: ${e.message}. Check your Hive URL in settings.`,
    });
  }
}

// ── Message Handler (from popup) ──────────────────────────────────────────────

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "SUBMIT_TASK") {
    chrome.storage.local.get("hive_url").then(({ hive_url }) => {
      const baseUrl = hive_url || DEFAULT_HIVE_URL;
      submitTask(baseUrl, msg.title, msg.description, msg.team, null)
        .then(() => sendResponse({ success: true }))
        .catch((e) => sendResponse({ success: false, error: e.message }));
    });
    return true; // Keep channel open for async
  }
});
