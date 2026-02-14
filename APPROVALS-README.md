# Approval Gates — Ship Faster Phase 2

## Overview

The Hive now implements **Ship Faster approval gates** — human confirmation is required before critical side effects like deployment.

## How It Works

### 1. Pipeline Execution

When you run the Dev pipeline (`POST /api/engine/autopilot`), the flow is:

```
Step 1: Spark discovers problem ✅
Step 2: Minion builds website ✅
⏸️  PAUSE — Approval Required
Step 3: Canvas creates mockup (waiting...)
Step 4: Lint reviews code (waiting...)
Step 5: Probe tests (waiting...)
Step 6: Showcase writes case study (waiting...)
```

### 2. Approval Request

After Step 2 (Minion builds the website), the pipeline automatically:
- Creates an approval request
- Saves it to `runs/dev-pipeline/active/{runId}/approvals.json`
- Updates `tasks.md` to show pending approval
- Pauses execution
- Returns response with approval details

### 3. Artifacts Created

**Approval stored in:**
```
runs/dev-pipeline/active/dev-1234567890-abc123/
├── approvals.json          # Approval requests and responses
├── proposal.md             # Problem documentation
├── tasks.md                # Pipeline steps + approval status
├── context.json            # Run metadata
├── evidence/
│   └── minion-*.html       # Generated website (for preview)
└── logs/
    └── autopilot.log       # Event log
```

**Example `approvals.json`:**
```json
[
  {
    "id": "approval-1234567890-xyz",
    "type": "deploy",
    "agent": "xalt",
    "action": "Deploy website: QuickBite Restaurant Ordering",
    "risk": "Public deployment - website will be accessible to everyone",
    "preview": "Check evidence folder for HTML preview: evidence/minion-*.html",
    "status": "pending",
    "createdAt": "2026-02-14T10:30:00.000Z"
  }
]
```

**Example `tasks.md` with approval:**
```markdown
# Dev Pipeline Tasks

## Status
Current: pending_approval

## Pipeline Steps
[x] **Step 1: Concept: QuickBite** (spark)
[x] **Step 2: Build: QuickBite** (minion)
[ ] **Step 3: Mockup: QuickBite** (canvas)
[ ] **Step 4: Review: QuickBite** (lint)
[ ] **Step 5: Test: QuickBite** (probe)
[ ] **Step 6: Case study: QuickBite** (showcase)

## Approvals

[ ] **Deploy website: QuickBite** — ⏳ PENDING
  - ID: `approval-1234567890-xyz`
  - Type: deploy
  - Agent: xalt
  - Risk: Public deployment - website will be accessible to everyone
  - Preview: Check evidence folder for HTML preview: evidence/minion-*.html
  - Status: PENDING
  - **Action Required:** Approve or deny this deployment to continue pipeline
```

---

## Usage

### Option 1: API (Manual)

**1. Start pipeline:**
```bash
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'
```

Response after Step 2:
```json
{
  "message": "[dev] Step 2/6 complete - AWAITING APPROVAL",
  "status": "pending_approval",
  "approval": {
    "id": "approval-1234567890-xyz",
    "type": "deploy",
    "action": "Deploy website: QuickBite",
    "risk": "Public deployment - website will be accessible to everyone",
    "preview": "Check evidence/minion-*.html"
  },
  "nextStep": "POST /api/approvals { ... }"
}
```

**2. Check pending approvals:**
```bash
curl http://localhost:3000/api/approvals
```

**3. Approve deployment:**
```bash
curl -X POST http://localhost:3000/api/approvals \
  -H "Content-Type: application/json" \
  -d '{
    "runId": "dev-1234567890-abc123",
    "approvalId": "approval-1234567890-xyz",
    "action": "approve"
  }'
```

**4. Resume pipeline:**
```bash
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'
```

### Option 2: UI Component

Add the `<ApprovalPanel />` component to your dashboard:

```tsx
import ApprovalPanel from "@/components/ApprovalPanel";

export default function Dashboard() {
  return (
    <div>
      {/* Your dashboard content */}
      <ApprovalPanel />
    </div>
  );
}
```

The component will:
- Auto-refresh every 5 seconds
- Show all pending approvals
- Allow approve/deny with one click
- Display risk assessment and preview info

---

## API Reference

### GET /api/approvals

Get all pending approvals across active runs.

**Response:**
```json
{
  "approvals": [
    {
      "id": "approval-1234567890-xyz",
      "runId": "dev-1234567890-abc123",
      "type": "deploy",
      "agent": "xalt",
      "action": "Deploy website: QuickBite",
      "risk": "Public deployment",
      "preview": "Check evidence/minion-*.html",
      "status": "pending",
      "createdAt": "2026-02-14T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

### POST /api/approvals

Approve or deny an approval request.

**Request:**
```json
{
  "runId": "dev-1234567890-abc123",
  "approvalId": "approval-1234567890-xyz",
  "action": "approve",
  "reason": "optional denial reason"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Approval granted",
  "approvalId": "approval-1234567890-xyz"
}
```

---

## Approval Types

| Type | Description | When Triggered |
|------|-------------|----------------|
| `deploy` | Public deployment | After website is built (Step 2) |
| `database` | Database changes | Before schema migrations |
| `payment` | Payment processing | Before charging customers |
| `destructive` | Destructive actions | Before deleting data |

---

## Benefits

1. **Safety** — Prevents unwanted deployments or side effects
2. **Transparency** — All approvals logged in run artifacts
3. **Resumability** — Pipeline can be paused and resumed anytime
4. **Auditability** — Approval history saved with timestamps
5. **Control** — Human oversight for critical decisions

---

## Files Modified/Created

### New Files
- `lib/services/approval-service.ts` — Core approval logic
- `app/api/approvals/route.ts` — Approval API endpoint
- `components/ApprovalPanel.tsx` — UI component for approvals
- `APPROVALS-README.md` — This file

### Modified Files
- `app/api/engine/autopilot/route.ts` — Integrated approval gates
- `lib/services/artifact-service.ts` — Updated tasks.md format
- `SHIP-FASTER-INTEGRATION.md` — Documented Phase 2 completion

---

## Next Steps (Phase 3)

Extract agent prompts to reusable skills:
- Create `the-hive/skills/agent-spark/SKILL.md`
- Create `the-hive/skills/agent-minion/SKILL.md`
- Move inline prompts to skill files
- Add references/ for design assets
- Add scripts/ for validation

---

**Ship Faster Phase 2 is now COMPLETE! 🚀**
