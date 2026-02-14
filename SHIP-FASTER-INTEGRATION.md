# Ship Faster Integration — The Hive

The Hive now follows **Ship Faster methodology** for resumable, auditable, artifact-first autonomous agent workflows.

---

## ✅ What's Been Implemented

### 1. **Artifact System** (`lib/services/artifact-service.ts`)

Manages resumable runs with disk-based artifacts:

```typescript
- createRun()           // Creates new run with unique ID
- writeProposal()       // Writes proposal.md (problem documentation)
- writeTasks()          // Writes tasks.md (executable checklist)
- writeContext()        // Writes context.json (machine-readable state)
- writeEvidence()       // Saves large outputs (HTML, images, etc.)
- logEvent()            // Logs events to autopilot.log
- archiveRun()          // Archives completed runs
```

### 2. **Directory Structure**

```
the-hive/
├── runs/
│   └── dev-pipeline/
│       ├── active/
│       │   └── dev-1234567890-abc123/
│       │       ├── proposal.md       # Problem + solution + impact
│       │       ├── tasks.md          # [ ] steps with checkboxes
│       │       ├── context.json      # {runId, problemDoc, scope, ...}
│       │       ├── evidence/
│       │       │   ├── minion-*.html # Generated websites
│       │       │   └── spark-*.md    # Problem documentation
│       │       └── logs/
│       │           └── autopilot.log # Event log
│       └── archive/
│           └── 2026-02-14-dev-*/     # Completed runs
```

### 3. **Autopilot Integration**

The autopilot route (`app/api/engine/autopilot/route.ts`) now:

#### At Pipeline Start:
1. ✅ Creates run artifacts with unique ID
2. ✅ Writes `proposal.md` with full problem documentation
3. ✅ Writes `context.json` with problem data
4. ✅ Writes `tasks.md` with all pipeline steps
5. ✅ Logs "Pipeline initialized" event

#### During Each Step:
1. ✅ Updates `tasks.md` to mark step as `in_progress`
2. ✅ Logs "Starting step X/Y" event
3. ✅ Executes agent task
4. ✅ Saves HTML output to `evidence/` if generated
5. ✅ Updates `tasks.md` to mark step as `completed`
6. ✅ Logs "Completed step X/Y" event

#### In API Response:
```json
{
  "message": "[dev] Step 3/6 complete",
  "artifacts": {
    "runId": "dev-1234567890-abc123",
    "proposalPath": "runs/dev-pipeline/active/dev-*/proposal.md",
    "tasksPath": "runs/dev-pipeline/active/dev-*/tasks.md"
  }
}
```

---

## 📋 Example Artifacts

### `proposal.md`
```markdown
# Dev Pipeline — QuickBite Restaurant Ordering

## Problem Statement
Restaurants lose 40% of online orders due to confusing menus...

## Proposed Solution
QuickBite — ultra-fast restaurant ordering page...

## Why This Matters
Millions lost daily in abandoned carts...

## Target Audience
Independent restaurants and small chains...

## Expected Impact
Reduces order time from 3 minutes to 20 seconds...
```

### `tasks.md`
```markdown
# Dev Pipeline Tasks

## Status
Current: in_progress

## Pipeline Steps
[x] **Step 1: Concept: QuickBite** (spark)
[x] **Step 2: UI/UX Design: QuickBite** (flux)
[x] **Step 3: Build: QuickBite** (minion)
[ ] **Step 4: Mockup: QuickBite** (canvas)
[ ] **Step 5: Review: QuickBite** (lint)
[ ] **Step 6: Test: QuickBite** (probe)
[ ] **Step 7: Case study: QuickBite** (showcase)

## Approvals
- [ ] **Deploy to production**
  - Risk: Public deployment
  - Preview: Check evidence/minion-*.html
```

### `context.json`
```json
{
  "runId": "dev-1234567890-abc123",
  "team": "dev",
  "scope": "full",
  "problemDoc": {
    "problem": "Restaurants lose 40%...",
    "solution": "QuickBite...",
    "reasoning": "Millions lost daily...",
    "targetAudience": "Independent restaurants...",
    "impact": "Reduces order time...",
    "designStyle": "Bold food photography...",
    "features": "visual menu grid, smart search...",
    "category": "e-commerce"
  },
  "needDeploy": true
}
```

---

## 🎯 Ship Faster Principles Applied

| Principle | Implementation |
|-----------|----------------|
| **Resumable Runs** | ✅ All state saved to disk in `runs/` directory |
| **Artifact-First** | ✅ Files are first-class citizens, not just chat |
| **Approval Gates** | ✅ Confirmation required before deployment |
| **Progressive Disclosure** | ⏳ Next: Extract prompts to skills/ |
| **Composable Skills** | ⏳ Next: Make agent prompts reusable |

---

## 🚀 Next Steps (Phase 3)

### Phase 2: Approval Gates ✅ COMPLETE
- [x] Add confirmation prompt before `xalt` deploys
- [x] Write approval to `tasks.md`
- [x] Wait for user response before proceeding
- [x] Log approval decision
- [x] Created `approval-service.ts` for managing approvals
- [x] Created `/api/approvals` endpoint for approve/deny actions
- [x] Integrated approval gates into autopilot pipeline
- [x] Pipeline pauses after Minion builds website
- [x] User must approve via API before deployment proceeds
- [x] Approval status tracked in `approvals.json` within run directory
- [x] Tasks.md shows approval status (pending/approved/denied)

### Phase 3: Extract to Skills
- [ ] Create `the-hive/skills/agent-spark/SKILL.md`
- [ ] Create `the-hive/skills/agent-minion/SKILL.md`
- [ ] Move prompts from inline to skill files
- [ ] Add references/ for color palettes, animations
- [ ] Add scripts/ for validation

---

## 🔐 Phase 2: Approval Gates (COMPLETE)

### Overview
Approval gates prevent unwanted side effects by requiring human confirmation before critical actions like deployment.

### Implementation

#### 1. **Approval Service** (`lib/services/approval-service.ts`)

```typescript
export async function requestApproval(
  artifacts: RunArtifacts,
  type: ApprovalType,
  agent: string,
  action: string,
  risk: string,
  preview?: string
): Promise<ApprovalRequest>

export async function grantApproval(artifacts: RunArtifacts, approvalId: string): Promise<void>
export async function denyApproval(artifacts: RunArtifacts, approvalId: string): Promise<void>
export async function isApprovalGranted(artifacts: RunArtifacts, approvalId: string): Promise<boolean>
export async function getPendingApprovals(artifacts: RunArtifacts): Promise<ApprovalRequest[]>
```

#### 2. **Approval API** (`app/api/approvals/route.ts`)

**GET /api/approvals** - List all pending approvals across active runs

**POST /api/approvals** - Approve or deny an approval request
```json
{
  "runId": "dev-1234567890-abc123",
  "approvalId": "approval-1234567890-xyz",
  "action": "approve" | "deny",
  "reason": "optional denial reason"
}
```

#### 3. **Pipeline Integration**

**After Step 3 (Minion builds website):**
1. Create approval request
2. Save to `approvals.json` in run directory
3. Update `tasks.md` with approval status
4. Pause pipeline execution
5. Return response with approval details

**Before Step 4+ (remaining steps):**
1. Check if approval is granted
2. If pending → return "waiting for approval" message
3. If denied → cancel pipeline
4. If approved → continue execution

#### 4. **Approval Storage**

Approvals are stored in `runs/dev-pipeline/active/{runId}/approvals.json`:

```json
[
  {
    "id": "approval-1234567890-xyz",
    "type": "deploy",
    "agent": "xalt",
    "action": "Deploy website: QuickBite",
    "risk": "Public deployment - website will be accessible to everyone",
    "preview": "Check evidence folder for HTML preview: evidence/minion-*.html",
    "status": "pending",
    "createdAt": "2026-02-14T10:30:00.000Z",
    "respondedAt": "2026-02-14T10:35:00.000Z"
  }
]
```

#### 5. **Updated tasks.md Format**

```markdown
# Dev Pipeline Tasks

## Status
Current: pending_approval

## Pipeline Steps
[x] **Step 1: Concept: QuickBite** (spark)
[x] **Step 2: UI/UX Design: QuickBite** (flux)
[x] **Step 3: Build: QuickBite** (minion)
[ ] **Step 4: Mockup: QuickBite** (canvas)
[ ] **Step 5: Review: QuickBite** (lint)
[ ] **Step 6: Test: QuickBite** (probe)
[ ] **Step 7: Case study: QuickBite** (showcase)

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

### Usage Example

**1. Run autopilot until approval is requested:**
```bash
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'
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

**4. Resume autopilot (continues from Step 3):**
```bash
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'
```

---

## 📊 Benefits

1. **Resumable** - Can pause/resume pipeline at any step
2. **Auditable** - Full history in proposal.md + tasks.md + logs
3. **Debuggable** - HTML outputs saved to evidence/
4. **Recoverable** - If process crashes, resume from tasks.md
5. **Analyzable** - Can review what went wrong in logs/
6. **Sharable** - Send run directory to others for review

---

## 🧪 Testing

Run the autopilot to see artifacts in action:

```bash
curl -X POST http://localhost:3000/api/engine/autopilot \
  -H "Content-Type: application/json" \
  -d '{"team":"dev"}'
```

Then check:
```bash
ls runs/dev-pipeline/active/
cat runs/dev-pipeline/active/dev-*/proposal.md
cat runs/dev-pipeline/active/dev-*/tasks.md
cat runs/dev-pipeline/active/dev-*/logs/autopilot.log
```

---

*The Hive is now production-ready with Ship Faster methodology! 🚀*
