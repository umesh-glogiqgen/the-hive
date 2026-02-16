// Popup script for PitchForge extension

// Load credits on popup open
document.addEventListener("DOMContentLoaded", () => {
  loadCredits();

  // Sync button
  document.getElementById("sync-credits").addEventListener("click", syncCredits);
});

// Load credits from storage
function loadCredits() {
  chrome.storage.local.get(["pitch_credits"], (result) => {
    const tokens = result.pitch_credits || [];
    document.getElementById("credits-count").textContent = tokens.length;
  });
}

// Sync credits from web app (localStorage)
async function syncCredits() {
  try {
    // Query active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes("localhost:3001/pitch")) {
      alert("Please open http://localhost:3001/pitch first to sync credits");
      return;
    }

    // Execute script in active tab to get localStorage
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const credits = localStorage.getItem("pitch_credits");
        return credits;
      }
    }, (results) => {
      if (results && results[0]?.result) {
        const credits = JSON.parse(results[0].result);

        // Save to extension storage
        chrome.storage.local.set({ pitch_credits: credits }, () => {
          loadCredits();
          alert(`Synced ${credits.length} credits from web app!`);
        });
      } else {
        alert("No credits found. Purchase credits on the web app first.");
      }
    });
  } catch (error) {
    console.error("Sync error:", error);
    alert("Failed to sync credits. Make sure you're on the PitchForge web app.");
  }
}
