# R22 Guard History / Bypass Audit Final Evidence Pack

## 1. Executive Summary

R22 closes the R21-B2 Scenario 8 governance gap by adding guard event history, bypass audit detection, and report evidence for high-risk changes that bypass guard.

**Final result:**

| Phase | Status |
|:---|:---|
| R22-A Guard Event Schema + Writer | PASS |
| R22-B Guard History Store | PASS |
| R22-C Audit Command MVP | PASS |
| R22-D Report Integration | PASS |
| R22-E Wenstar Scenario 8 Re-validation | PASS |
| **R21-B2 Scenario 8 (bypass detection)** | **PARTIAL → PASS** |
| **Tests** | **267/267 PASS (17 files)** |
| **Ready for merge to main** | **YES** |

## 2. Original Gap

In R21-B2 Deep Governance Trial, post-scan could detect that HIGH-risk files had changed, but could not prove whether guard had been executed before the modification.

**Scenario 8 status before R22:**

- Status: **PARTIAL**
- Gap: No durable guard evidence. No mechanism to detect bypass.
- Risk: An AI coding agent could modify HIGH-risk files without running guard, and the harness could not detect this after the fact.

## 3. R22 Solution

R22 added four layers of governance, each building on the previous:

```
R22-A: Guard writes event      → guard-events.jsonl
R22-B: History store reads it  → read, parse, filter, summarize
R22-C: Audit compares changes  → 6 finding types, exit codes
R22-D: Report shows evidence   → Section 10: Guard History / Bypass Audit
R22-E: Wenstar proves it       → Scenario 8: PARTIAL → PASS
```

## 4. R22 Milestones

### R22-A — Guard Event Schema + Writer

- New file: `src/agent-cnc/guard-event.ts`
- `createGuardEventId()` — ISO timestamp + random hex
- `sanitizeCommand()` — redacts `--plan <abs-path>`, `--api-key`, `--token`, etc.
- `fingerprintFiles()` — sha256 hash, MISSING/SKIPPED_TOO_LARGE/ERROR states
- `buildGuardEvent()` — assembles complete event from guard parameters
- `writeGuardEvent()` — appends to `.agent-cnc/history/guard-events.jsonl`
- Integrated into `cmdGuard` — writes event before exit for all paths
- 20 unit tests, TypeScript PASS

### R22-B — Guard History Store

- New file: `src/agent-cnc/guard-history.ts`
- `readGuardHistory()` — JSONL parse with corrupt/schema warnings
- `filterGuardEventsByBranch()` — exact branch match
- `filterGuardEventsByFiles()` — POSIX path intersection
- `sortGuardEventsNewestFirst()` — ISO timestamp descending
- `getRecentGuardEvents()` — top-N limit
- `summarizeGuardHistory()` — PASS/FAIL/risk/plan/timestamps
- `appendGuardHistoryEvent()` — re-export write semantics
- 24 unit tests, TypeScript PASS

### R22-C — Audit Command MVP

- New file: `src/agent-cnc/audit.ts`
- `auditGuardHistory()` — compares changed files vs guard history
- 6 finding types with severity mapping
- New CLI command: `agent-cnc audit`
- Options: `--files`, `--json`
- Exit codes: 0 = PASS, 1 = FAIL, 2 = ERROR
- 11 unit tests + CLI smoke, TypeScript PASS

### R22-D — Report Integration

- Modified: `src/agent-cnc/report.ts`
- `renderAuditSection()` — new section 10 in markdown reports
- `saveReport()` / `renderMarkdown()` extended with optional audit params
- `cmdReport` runs real-time audit + history summary
- Audit findings shown as evidence, not as report gate
- 267 tests PASS, TypeScript PASS

### R22-E — Wenstar Scenario 8 Re-validation

- Target: `src/m5/DeepSeekLLMProvider.ts` (HIGH risk)
- No guard event in history
- File temporarily modified, guard intentionally skipped
- **Audit result:** `NO_GUARD_EVENT [BLOCKER]` + exit(1) ✅
- Positive path also validated (guard with plan → audit PASS)
- Wenstar cleaned up, zero business code committed

## 5. Audit Finding Types

| # | Type | Severity | Trigger |
|:---|:---|:---|:---|
| 1 | `NO_GUARD_EVENT` | BLOCKER | No matching guard event found for HIGH-risk files |
| 2 | `GUARD_FAILED` | BLOCKER | Matching event exists but `guard.result = FAIL` |
| 3 | `PLAN_MISSING` | BLOCKER | Plan was required but not provided |
| 4 | `FILES_MISMATCH` | HIGH | Guard event doesn't cover all current HIGH-risk files |
| 5 | `STALE_GUARD_EVENT` | HIGH | Last matching event > 24 hours old |
| 6 | `UNKNOWN_HISTORY` | HIGH | History file present but no parseable events |

## 6. Command Behavior

### `agent-cnc audit`

```
Exit 0: AUDIT PASS — no governance violation
Exit 1: AUDIT FAIL — bypass findings detected
Exit 2: AUDIT ERROR — config load failure

Supports: --files, --json
```

### `agent-cnc report`

```
Always exit 0 (report is evidence, not gate)
Section 10: Guard History / Bypass Audit
  - Audit Status: PASS / FAIL
  - Findings list with severity icons
  - Guard History Summary table
  - Parse warnings count

Audit failures are shown as evidence but do not change report exit code.
```

## 7. Wenstar Scenario 8 Re-validation Evidence

```text
Target HIGH file: src/m5/DeepSeekLLMProvider.ts
Risk reason: LLM API 调用、提示词组装、reasoning_content 清洗

Steps:
1. Cleared guard history (.agent-cnc/history/guard-events.jsonl)
2. Modified file (1-line comment, no guard run)
3. Ran audit

Result:
  AUDIT: FAIL
  🔴 NO_GUARD_EVENT [BLOCKER]
     High-risk files changed but no guard event found in history.
  exit code: 1

R21-B2 Scenario 8: PARTIAL → PASS ✅
```

## 8. Validation Summary

```text
TypeScript: PASS (zero errors)
Tests: 267/267 PASS (17 test files)
  - utils.test.ts: 37
  - risk-router.test.ts: 27
  - validators.test.ts: 13
  - config.test.ts: 13
  - config-risk.integration.test.ts: 10
  - evidence.test.ts: 16
  - command-runner.test.ts: 14
  - cli.test.ts: 28
  - git.test.ts: 6
  - guard-event.test.ts: 20
  - guard-history.test.ts: 24
  - audit.test.ts: 11
  - cli-commands/validate.test.ts: 6
  - cli-commands/scan.test.ts: 15
  - cli-commands/guard.test.ts: 17
  - cli-commands/report.test.ts: 5
  - cli-commands/doctor.test.ts: 5

CLI doctor: PASS
CLI validate: PASS

Wenstar cleanup: No business code committed, no runtime history committed
```

## 9. Known Limitations

| Limitation | Severity | Notes |
|:---|:---|:---|
| Local JSONL evidence is not tamper-proof | INFO | An agent can delete `guard-events.jsonl`. This would be detected by `audit` as `UNKNOWN_HISTORY` (if the file is empty/corrupt) or `NO_GUARD_EVENT` (if deleted). |
| Audit depends on configured risk-map | INFO | If a project's risk-map is incomplete, some HIGH-risk files may not be classified as HIGH. |
| Report shows audit evidence but is not a CI gate | INFO | Use `agent-cnc audit` in CI for gating (R23). |
| Time staleness threshold is fixed at 24h | LOW | Configurable in R22-C via `maxEventAgeMs` parameter. |
| Branch-aware matching may need hardening | LOW | Cross-branch audit falls back to all events if no branch match. |
| Audit does not verify diff content | INFO | File coverage is checked by filename, not by diff fingerprint. Future R23/R24 could add diff-aware matching. |

## 10. Product Significance

R22 upgrades Agent CNC Harness from a **cooperative guard system** to an **auditable governance system**.

The core message:

> **You can bypass the guard, but not the audit evidence.**

Within the local evidence-chain model, HIGH-risk unguarded changes are now detectable after the fact. The harness does not prevent tampering (no cryptographic guarantees), but it ensures that tampering leaves a detectable trace.

The audit capability transforms the harness from "trust the agent" to "verify the agent" — from a passive gate to an active governance layer.

## 11. Final Recommendation

```
R22 Status: COMPLETE ✅

All phases passed:
  R22-A ✅ Guard Event Writer
  R22-B ✅ Guard History Store
  R22-C ✅ Audit Command MVP
  R22-D ✅ Report Integration
  R22-E ✅ Wenstar Scenario 8 Re-validation

Ready to merge R22 to main:  YES ✅
Ready for R23 release readiness:  YES ✅
```
