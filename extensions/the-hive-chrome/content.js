// Content script — shows a small confirmation toast when task is submitted
// PitchForge pattern: non-intrusive overlay with auto-dismiss

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TASK_SUBMITTED") {
    showToast(`🐝 Task sent to ${msg.agentId}!`, msg.title);
  }
});

function showToast(title, subtitle) {
  // Remove existing toast
  document.getElementById("hive-toast")?.remove();

  const toast = document.createElement("div");
  toast.id = "hive-toast";
  toast.innerHTML = `
    <div class="hive-toast-icon">🐝</div>
    <div class="hive-toast-text">
      <div class="hive-toast-title">${title}</div>
      <div class="hive-toast-sub">${subtitle?.slice(0, 50) || ""}</div>
    </div>
    <button class="hive-toast-close" onclick="this.parentElement.remove()">×</button>
  `;
  document.body.appendChild(toast);

  // Auto-dismiss after 4 seconds
  setTimeout(() => toast.remove(), 4000);
}
