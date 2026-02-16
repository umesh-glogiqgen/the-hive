// Content script - runs on Upwork, Fiverr, Freelancer.com

let overlayVisible = false;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "showOverlay") {
    showProposalOverlay(request.jobDescription);
  }
});

// Show proposal generation overlay
function showProposalOverlay(jobDescription) {
  if (overlayVisible) {
    return; // Don't show multiple overlays
  }

  overlayVisible = true;

  // Create overlay container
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
          <div class="pitchforge-job-preview">${jobDescription.substring(0, 200)}...</div>
        </div>

        <div class="pitchforge-section">
          <label>Your Bio</label>
          <textarea
            id="pitchforge-bio"
            placeholder="Paste your freelancer bio here (or it will load from saved settings)..."
            rows="3"
          ></textarea>
        </div>

        <div class="pitchforge-credits">
          Credits: <span id="pitchforge-credits-count">-</span>
        </div>

        <button id="pitchforge-generate" class="pitchforge-btn-primary">
          Generate Proposal 🚀
        </button>

        <div id="pitchforge-result" class="pitchforge-result" style="display: none;">
          <label>Generated Proposal</label>
          <div id="pitchforge-proposal" class="pitchforge-proposal"></div>
          <div class="pitchforge-actions">
            <button id="pitchforge-copy" class="pitchforge-btn-success">Copy to Clipboard</button>
            <button id="pitchforge-new" class="pitchforge-btn-secondary">Generate New</button>
          </div>
        </div>

        <div id="pitchforge-error" class="pitchforge-error" style="display: none;"></div>
        <div id="pitchforge-loading" class="pitchforge-loading" style="display: none;">
          <span class="pitchforge-spinner">⚙️</span> Generating proposal...
        </div>
      </div>

      <div class="pitchforge-footer">
        <a href="http://localhost:3001/pitch" target="_blank">Buy More Credits</a>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  // Load saved bio
  chrome.storage.local.get(["pitchforge_bio"], (result) => {
    if (result.pitchforge_bio) {
      document.getElementById("pitchforge-bio").value = result.pitchforge_bio;
    }
  });

  // Load credits
  updateCreditsDisplay();

  // Event listeners
  document.getElementById("pitchforge-close").addEventListener("click", closeOverlay);
  document.getElementById("pitchforge-generate").addEventListener("click", () => {
    generateProposal(jobDescription);
  });

  // Close on overlay background click
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeOverlay();
    }
  });
}

// Close overlay
function closeOverlay() {
  const overlay = document.getElementById("pitchforge-overlay");
  if (overlay) {
    overlay.remove();
    overlayVisible = false;
  }
}

// Update credits display
function updateCreditsDisplay() {
  chrome.runtime.sendMessage({ action: "getCredits" }, (response) => {
    const creditsEl = document.getElementById("pitchforge-credits-count");
    if (creditsEl) {
      creditsEl.textContent = response.credits;
    }
  });
}

// Generate proposal
async function generateProposal(jobDescription) {
  const bioEl = document.getElementById("pitchforge-bio");
  const bio = bioEl.value.trim();

  const errorEl = document.getElementById("pitchforge-error");
  const loadingEl = document.getElementById("pitchforge-loading");
  const resultEl = document.getElementById("pitchforge-result");

  // Clear previous states
  errorEl.style.display = "none";
  resultEl.style.display = "none";

  // Validate
  if (!bio || bio.length < 30) {
    errorEl.textContent = "Please enter your bio (at least 30 characters)";
    errorEl.style.display = "block";
    return;
  }

  // Save bio for future use
  chrome.storage.local.set({ pitchforge_bio: bio });

  // Get credits
  chrome.runtime.sendMessage({ action: "getCredits" }, async (response) => {
    const tokens = response.tokens || [];

    if (tokens.length === 0) {
      errorEl.textContent = "No credits remaining. Click 'Buy More Credits' below.";
      errorEl.style.display = "block";
      return;
    }

    const creditToken = tokens[0];

    // Show loading
    loadingEl.style.display = "block";

    // Generate proposal
    chrome.runtime.sendMessage({
      action: "generateProposal",
      jobDescription,
      bio,
      creditToken
    }, (result) => {
      loadingEl.style.display = "none";

      if (result.error) {
        errorEl.textContent = result.error;
        errorEl.style.display = "block";
        return;
      }

      // Consume credit
      chrome.runtime.sendMessage({ action: "consumeCredit" }, () => {
        updateCreditsDisplay();
      });

      // Show result
      const proposalEl = document.getElementById("pitchforge-proposal");
      proposalEl.textContent = result.proposal;
      resultEl.style.display = "block";

      // Set up copy button
      document.getElementById("pitchforge-copy").addEventListener("click", () => {
        navigator.clipboard.writeText(result.proposal);
        const btn = document.getElementById("pitchforge-copy");
        btn.textContent = "✓ Copied!";
        setTimeout(() => {
          btn.textContent = "Copy to Clipboard";
        }, 2000);
      });

      // Set up new generation button
      document.getElementById("pitchforge-new").addEventListener("click", () => {
        resultEl.style.display = "none";
        generateProposal(jobDescription);
      });
    });
  });
}
