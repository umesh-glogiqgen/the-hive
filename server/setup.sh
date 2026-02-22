#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════
# THE HIVE — One-Command VPS Setup
# Run as root on a fresh Ubuntu 22.04 server
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/umesh-glogiqgen/the-hive/main/server/setup.sh | bash
#
# Or on the server:
#   git clone https://github.com/umesh-glogiqgen/the-hive.git
#   cd the-hive/server
#   cp .env.example .env && nano .env   # fill in your values
#   bash setup.sh
# ═══════════════════════════════════════════════════════════════════════

set -euo pipefail

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()   { echo -e "${CYAN}[HIVE]${NC} $1"; }
ok()    { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }

log "Starting The Hive VPS setup..."

# ─── 1. System updates ────────────────────────────────────────────────
log "Updating system packages..."
apt-get update -qq && apt-get upgrade -y -qq
ok "System updated"

# ─── 2. Install Docker ───────────────────────────────────────────────
if ! command -v docker &>/dev/null; then
  log "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker && systemctl start docker
  ok "Docker installed"
else
  ok "Docker already installed: $(docker --version)"
fi

# ─── 3. Install Docker Compose v2 ────────────────────────────────────
if ! docker compose version &>/dev/null; then
  log "Installing Docker Compose..."
  apt-get install -y docker-compose-plugin
  ok "Docker Compose installed"
else
  ok "Docker Compose ready"
fi

# ─── 4. Clone The Hive (if not already here) ─────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"

if [ ! -f "$REPO_DIR/package.json" ]; then
  log "Cloning The Hive repository..."
  git clone --depth=1 https://github.com/umesh-glogiqgen/the-hive.git /opt/the-hive
  REPO_DIR=/opt/the-hive
  ok "Repository cloned to /opt/the-hive"
fi

cd "$REPO_DIR"

# ─── 5. Build TinyClaw ───────────────────────────────────────────────
TINYCLAW_DIR="$(dirname "$REPO_DIR")/tinyclaw"
if [ -d "$TINYCLAW_DIR" ]; then
  log "Building TinyClaw..."
  cd "$TINYCLAW_DIR"
  npm install --silent
  npm run build:main
  cd "$REPO_DIR"
  ok "TinyClaw built"
else
  warn "TinyClaw not found at $TINYCLAW_DIR — skipping"
fi

# ─── 6. Check .env ────────────────────────────────────────────────────
SERVER_DIR="$REPO_DIR/server"
if [ ! -f "$SERVER_DIR/.env" ]; then
  warn ".env not found — copying from example"
  cp "$SERVER_DIR/.env.example" "$SERVER_DIR/.env"
  warn "IMPORTANT: Edit $SERVER_DIR/.env with your values before continuing"
  warn "Required: HIVE_DOMAIN, TELEGRAM_BOT_TOKEN, GROQ_API_KEY"
  echo ""
  read -p "Press Enter after editing .env to continue..." </dev/tty
fi

source "$SERVER_DIR/.env" 2>/dev/null || true

# ─── 7. Firewall setup ───────────────────────────────────────────────
if command -v ufw &>/dev/null; then
  log "Configuring firewall..."
  ufw allow 22/tcp   # SSH
  ufw allow 80/tcp   # HTTP
  ufw allow 443/tcp  # HTTPS
  ufw allow 1935/tcp # RTMP (streaming)
  ufw --force enable
  ok "Firewall configured"
fi

# ─── 8. Create log directories ───────────────────────────────────────
mkdir -p /var/log/caddy /var/log/hive
ok "Log directories created"

# ─── 9. Launch core services ─────────────────────────────────────────
log "Starting core services (Caddy + TinyClaw + n8n + SearXNG)..."
cd "$SERVER_DIR"
docker compose up -d caddy tinyclaw n8n searxng watchtower

ok "Core services started"

# ─── 10. Import n8n workflows ─────────────────────────────────────────
sleep 5  # wait for n8n to be ready
N8N_WORKFLOWS_DIR="$REPO_DIR/n8n-workflows"
if [ -d "$N8N_WORKFLOWS_DIR" ]; then
  log "Importing n8n workflows..."
  WORKFLOW_COUNT=$(ls "$N8N_WORKFLOWS_DIR"/*.json 2>/dev/null | wc -l)
  warn "Import workflows manually at http://localhost:5678 → Workflows → Import"
  warn "Found $WORKFLOW_COUNT workflows in $N8N_WORKFLOWS_DIR"
fi

# ─── 11. Set Telegram webhook ─────────────────────────────────────────
if [ -n "${TELEGRAM_BOT_TOKEN:-}" ] && [ -n "${HIVE_URL:-}" ]; then
  log "Setting Telegram webhook to The Hive..."
  WEBHOOK_URL="${HIVE_URL}/api/bot/telegram"
  RESULT=$(curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook?url=${WEBHOOK_URL}")
  if echo "$RESULT" | grep -q '"ok":true'; then
    ok "Telegram webhook set → $WEBHOOK_URL"
  else
    warn "Telegram webhook failed: $RESULT"
    warn "Set manually: https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook?url=${HIVE_URL}/api/bot/telegram"
  fi
fi

# ─── 12. Print status ─────────────────────────────────────────────────
echo ""
echo -e "${GREEN}═══════════════════════════════════════════${NC}"
echo -e "${GREEN}  THE HIVE SERVER IS RUNNING  🐝${NC}"
echo -e "${GREEN}═══════════════════════════════════════════${NC}"
echo ""
echo "Services:"
docker compose ps --format "table {{.Name}}\t{{.Status}}" 2>/dev/null || true
echo ""
echo "Access:"
echo "  n8n workflows:   https://${HIVE_DOMAIN:-your-domain}/n8n/"
echo "  Live dashboard:  ${HIVE_URL:-https://the-hive-iota.vercel.app}/live"
echo ""
echo "Optional services:"
echo "  NanoBot:    docker compose --profile nanobot up -d nanobot"
echo "  Research:   docker compose --profile research up -d agenticseek"
echo "  Streaming:  docker compose --profile streaming up -d restreamer"
echo ""
echo "Logs:  docker compose logs -f"
echo "Stop:  docker compose down"
echo ""
