// Background service worker for PitchForge extension

// API endpoint (change to production URL when deployed)
const API_BASE = "http://localhost:3000";

// Create context menu on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "pitchforge-generate",
    title: "Generate Proposal with PitchForge 🎯",
    contexts: ["selection"]
  });

  console.log("PitchForge extension installed!");
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "pitchforge-generate") {
    const selectedText = info.selectionText;

    // Send message to content script to show overlay
    chrome.tabs.sendMessage(tab.id, {
      action: "showOverlay",
      jobDescription: selectedText
    });
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "generateProposal") {
    handleGenerateProposal(request.jobDescription, request.bio, request.creditToken)
      .then(sendResponse)
      .catch(error => sendResponse({ error: error.message }));
    return true; // Keep channel open for async response
  }

  if (request.action === "getCredits") {
    chrome.storage.local.get(["pitch_credits"], (result) => {
      const tokens = result.pitch_credits || [];
      sendResponse({ credits: tokens.length, tokens });
    });
    return true;
  }

  if (request.action === "consumeCredit") {
    chrome.storage.local.get(["pitch_credits"], (result) => {
      const tokens = result.pitch_credits || [];
      const remainingTokens = tokens.slice(1);
      chrome.storage.local.set({ pitch_credits: remainingTokens }, () => {
        sendResponse({ credits: remainingTokens.length });
      });
    });
    return true;
  }
});

// Generate proposal via API
async function handleGenerateProposal(jobDescription, bio, creditToken) {
  try {
    const response = await fetch(`${API_BASE}/api/pitch/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobDescription,
        freelancerBio: bio,
        creditToken
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to generate proposal");
    }

    return { success: true, proposal: data.proposal };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
