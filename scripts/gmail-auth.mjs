#!/usr/bin/env node
/**
 * Gmail OAuth Setup — run this ONCE to get your refresh token.
 *
 * Steps:
 *   1. Go to console.cloud.google.com → your project
 *   2. APIs & Services → Credentials → click your OAuth client
 *   3. Under "Authorized redirect URIs" → Add: http://localhost:8080
 *   4. Save, then run: node scripts/gmail-auth.mjs
 *   5. Browser opens automatically → sign in → allow permissions
 *   6. Script captures the token automatically
 *   7. Copy GMAIL_REFRESH_TOKEN into .env.local
 *   8. Run: pm2 restart all --update-env
 */

import { createServer } from "http";
import { URL } from "url";

const CLIENT_ID     = process.env.GMAIL_CLIENT_ID;
const CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("❌ Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET in .env.local first");
  console.error("   Then run: source .env.local && node scripts/gmail-auth.mjs");
  console.error("   Or on Windows: set GMAIL_CLIENT_ID=... && node scripts/gmail-auth.mjs");
  process.exit(1);
}

const PORT         = 8080;
const REDIRECT_URI = `http://localhost:${PORT}`;
const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.metadata",
].join(" ");

const authUrl =
  `https://accounts.google.com/o/oauth2/v2/auth?` +
  `client_id=${encodeURIComponent(CLIENT_ID)}&` +
  `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
  `response_type=code&` +
  `scope=${encodeURIComponent(SCOPES)}&` +
  `access_type=offline&` +
  `prompt=consent`;

console.log("\n🔑 Gmail OAuth Setup");
console.log("====================\n");
console.log("Starting local server on http://localhost:" + PORT + " ...");
console.log("\nOpen this URL in your browser:\n");
console.log(authUrl);
console.log("\nWaiting for Google to redirect back...\n");

// Try to open browser automatically
import("child_process").then(({ exec }) => {
  const cmd =
    process.platform === "win32" ? `start "" "${authUrl}"` :
    process.platform === "darwin" ? `open "${authUrl}"` :
    `xdg-open "${authUrl}"`;
  exec(cmd, () => {}); // best effort
});

// Spin up temporary HTTP server to catch the OAuth callback
const server = createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const code  = urlObj.searchParams.get("code");
  const error = urlObj.searchParams.get("error");

  if (error) {
    res.writeHead(400, { "Content-Type": "text/html" });
    res.end(`<h2>❌ Authorization failed: ${error}</h2><p>Close this tab and try again.</p>`);
    server.close();
    console.error("\n❌ Authorization failed:", error);
    process.exit(1);
  }

  if (!code) {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<h2>Waiting for authorization...</h2>");
    return;
  }

  // Exchange code for tokens
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id:     CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code,
        grant_type:    "authorization_code",
        redirect_uri:  REDIRECT_URI,
      }),
    });

    const data = await tokenRes.json();

    if (data.refresh_token) {
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(`
        <h2>✅ Success! Gmail authorized.</h2>
        <p>Your refresh token:</p>
        <pre style="background:#f0f0f0;padding:16px;border-radius:8px;word-break:break-all">${data.refresh_token}</pre>
        <p>Add this to your <code>.env.local</code>:</p>
        <pre style="background:#f0f0f0;padding:16px;border-radius:8px">GMAIL_REFRESH_TOKEN=${data.refresh_token}</pre>
        <p>Then run: <code>pm2 restart all --update-env</code></p>
        <p>You can close this tab.</p>
      `);

      console.log("\n✅ Success! Add this to your .env.local:\n");
      console.log(`GMAIL_REFRESH_TOKEN=${data.refresh_token}`);
      console.log("\nThen restart PM2:");
      console.log("  pm2 restart all --update-env\n");
    } else {
      res.writeHead(400, { "Content-Type": "text/html" });
      res.end(`<h2>❌ Failed to get refresh token</h2><pre>${JSON.stringify(data, null, 2)}</pre>`);
      console.error("\n❌ Failed:", JSON.stringify(data, null, 2));
    }
  } catch (e) {
    res.writeHead(500, { "Content-Type": "text/html" });
    res.end(`<h2>❌ Error: ${e.message}</h2>`);
    console.error("\n❌ Error:", e.message);
  }

  server.close();
  setTimeout(() => process.exit(0), 1000);
});

server.listen(PORT, () => {
  console.log(`✅ Listening on http://localhost:${PORT}`);
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") {
    console.error(`\n❌ Port ${PORT} is already in use. Kill whatever is using it and retry.`);
    console.error("   On Windows: netstat -ano | findstr :8080  then: taskkill /PID <pid> /F");
  } else {
    console.error("\n❌ Server error:", e.message);
  }
  process.exit(1);
});
