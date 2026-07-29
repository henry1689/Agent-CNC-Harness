# R23-A Wenstar Release Readiness Plan

## 1. Purpose

Define how Agent CNC Harness should evaluate whether a real project (starting with Wenstar) is ready for GitHub release.

R23 moves Agent CNC Harness from **agent change governance** toward **release governance** — from "did the agent follow the process" to "is this project safe to release."

## 2. Scope

R23 targets **Wenstar** as the first real project release readiness case.

- R23-A: Plan only (this document)
- R23-B: Scanner MVP implementation
- R23-C: Wenstar dry-run evidence
- R23-D: Report integration
- R23-E: Final evidence pack

## 3. Release Readiness Decision Model

| Decision | Meaning |
|:---|:---|
| `READY` | No blockers or warnings. All required checks complete. |
| `READY_WITH_WARNINGS` | No blockers, but warnings present. Release is possible with caveats. |
| `BLOCKED` | At least one BLOCKER finding. Release should not proceed. |
| `UNKNOWN` | Missing critical context or scanner internal failure. |

Decision rules:
- Any BLOCKER finding → `BLOCKED`
- No BLOCKER but WARNING findings exist → `READY_WITH_WARNINGS`
- No BLOCKER/WARNING and all required checks complete → `READY`
- Scanner fails internally or context is insufficient → `UNKNOWN`

## 4. Finding Severity Model

| Severity | Meaning |
|:---|:---|
| `BLOCKER` | Release must not proceed. |
| `WARNING` | Release can proceed but with documented caveats. |
| `INFO` | Informational observation. No impact on release decision. |

### Finding Categories

| Category | Description |
|:---|:---|
| `SECURITY` | Secrets, credentials, tokens, private keys |
| `PRIVACY` | Personal data, user content, private profiles |
| `RUNTIME_ARTIFACT` | Logs, generated reports, history files |
| `DOCUMENTATION` | README, install instructions, usage docs |
| `CONFIGURATION` | Config files, env templates, safe defaults |
| `BUILD` | Build/compile readiness |
| `TEST` | Test suite readiness |
| `CI` | CI/CD pipeline readiness |
| `PACKAGE` | Package metadata completeness |
| `LLM_PROVIDER` | LLM provider key/config safety |
| `PROMPT_SAFETY` | Prompt content that may contain private data |
| `RELEASE_PROCESS` | Release notes, changelog, versioning |

### Finding Schema

```json
{
  "id": "SECRET_ENV_FILE_PRESENT",
  "severity": "BLOCKER",
  "category": "SECURITY",
  "title": "A .env file is present in release candidate",
  "message": "Release candidate contains environment secrets or secret-like configuration.",
  "files": [".env"],
  "recommendation": "Remove .env from release and provide .env.example.",
  "evidence": {
    "matchedPaths": [".env"],
    "check": "secret-file-presence"
  }
}
```

## 5. Generic Open-source Release Checks

### 5.1 Secret and Credential Safety

| Check | Severity |
|:---|:---|
| `.env` file present in tracked/release files | BLOCKER |
| `.env.*` local variant files | BLOCKER |
| API key patterns (sk-..., ghp_..., etc.) | BLOCKER |
| token-like strings in source code | WARNING/BLOCKER |
| Private key files (.pem, .key, .p12) | BLOCKER |
| Credential JSON files (service account keys) | BLOCKER |

### 5.2 Private Data Safety

| Check | Severity |
|:---|:---|
| Database files (.db, .sqlite, .sqlite3) in tracked files | BLOCKER |
| Local user data directories | BLOCKER |
| Chat/conversation log files | BLOCKER |
| Memory/state serialized files | BLOCKER |
| Personal profile exports | BLOCKER |

### 5.3 Runtime Artifact Safety

| Check | Severity |
|:---|:---|
| Runtime logs in tracked files | WARNING |
| Generated reports from previous runs | WARNING |
| Guard history files (.agent-cnc/history/*.jsonl) | WARNING |
| latest-result.json / latest-scan.json | WARNING |
| Build/cache artifacts | WARNING/BLOCKER |
| Temp files (.tmp, ~ backups) | WARNING |

### 5.4 Documentation Readiness

| Check | Severity |
|:---|:---|
| README.md exists | BLOCKER if missing |
| Install instructions present | WARNING if missing |
| Usage/quick-start instructions present | WARNING if missing |
| Configuration documentation present | WARNING if missing |
| Safety/privacy notes present | WARNING if missing |
| Changelog or release notes present | INFO if missing |

### 5.5 License Readiness

| Check | Severity |
|:---|:---|
| LICENSE file present | WARNING if missing (configurable to BLOCKER) |
| Package metadata license field populated | WARNING if missing |

### 5.6 Configuration Template Readiness

| Check | Severity |
|:---|:---|
| `.env.example` exists if project requires `.env` | WARNING if missing |
| Config example files (config.example.*) | WARNING if missing |
| No real secrets in example files | BLOCKER |

### 5.7 Build/Test Readiness

| Check | Severity |
|:---|:---|
| Test command available in package.json | WARNING if missing |
| Build/typecheck command available | WARNING if missing |
| Tests pass when executed (if possible) | BLOCKER if failing |
| Build/typecheck passes when executed | BLOCKER if failing |

### 5.8 CI Readiness

| Check | Severity |
|:---|:---|
| GitHub Actions workflow present | WARNING if missing |
| Basic test workflow runs on push/PR | INFO if present |
| Release workflow present | INFO |

### 5.9 Package Metadata Readiness

| Check | Severity |
|:---|:---|
| `package.json` has `name` field | BLOCKER if missing |
| `package.json` has `version` field | WARNING if missing |
| `package.json` has `description` field | INFO if missing |
| `package.json` has `repository` field | INFO if missing |
| `package.json` has `files` or `.gitignore` exclusions | INFO |

## 6. Wenstar-specific Checks

Wenstar is an AI companion cognitive system (情感伴侣类脑认知系统). It has unique release safety concerns:

### 6.1 LLM Provider Configuration

| Check | Severity |
|:---|:---|
| DeepSeek/OpenAI API key patterns in source | BLOCKER |
| Provider base URLs with embedded credentials | BLOCKER |
| Provider config files with real defaults | BLOCKER |
| `src/common/const/llm-config.ts` contains hardcoded keys | BLOCKER |

### 6.2 Local Data Storage

| Check | Severity |
|:---|:---|
| `data/webui/fusion_memory.db` in tracked files | BLOCKER |
| Local SQLite files with user data | BLOCKER |
| Memory vault snapshots | BLOCKER |
| Dream/generated content exports | BLOCKER |

### 6.3 Prompt and Personality Safety

| Check | Severity |
|:---|:---|
| Prompt files contain embedded API keys | BLOCKER |
| Prompt files contain real user conversation excerpts | BLOCKER |
| Companion personality profiles include private data | BLOCKER |
| `reasoning_content` policy documentation present | WARNING |

### 6.4 Python Backend Safety (bionic-brain, bionic-cognitive-engine)

| Check | Severity |
|:---|:---|
| `.env` with real values | BLOCKER |
| `docker-compose.yml` with embedded secrets | BLOCKER |
| Python config files with real credentials | BLOCKER |
| Migration scripts with hardcoded defaults | WARNING |

## 7. Secret and Private Data Safety Boundaries

The scanner must:

- Print **file path and finding type only**
- **Never** print the matched secret value
- Redact matched strings to pattern classes (`sk-****`, `ghp_****`)
- Not open or read large database files
- Not parse private conversation content
- Not upload, transmit, or cache any data

## 8. Runtime Artifact Policy

The following should never be committed or released:

```
.agent-cnc/history/guard-events.jsonl
.agent-cnc/reports/latest-result.json
.agent-cnc/reports/latest-scan.json
.agent-cnc/reports/latest.md
.agent-cnc/reports/evidence-report-*.md
.agent-cnc/reports/evidence-report-*.json
logs/
*.log
coverage/
.vitest/
dist/
build/
node_modules/
```

## 9. Output Format

### Markdown Report

```markdown
# Release Readiness Report

**Project:** Wenstar
**Decision:** BLOCKED
**Date:** 2026-07-29

## Summary

| Severity | Count |
|:---|---:|
| BLOCKER | 2 |
| WARNING | 5 |
| INFO | 3 |

## Findings

### BLOCKER: SECRET_ENV_FILE_PRESENT [SECURITY]
...
```

### JSON Report

```json
{
  "project": "Wenstar",
  "decision": "BLOCKED",
  "timestamp": "2026-07-29T...",
  "summary": { "blocker": 2, "warning": 5, "info": 3 },
  "findings": [...]
}
```

## 10. CLI UX Proposal

```bash
# Basic scan
agent-cnc release-readiness --target /path/to/project

# JSON output
agent-cnc release-readiness --target /path/to/project --json

# Markdown report to file
agent-cnc release-readiness --target /path/to/project --output report.md

# Wenstar preset
agent-cnc release-readiness --preset wenstar
```

## 11. R23-B MVP Scope

R23-B implements:

- Finding schema (severity, category, title, message, files, recommendation)
- Filesystem-based secret/private/runtime checks
- README/LICENSE/.env.example checks
- Package metadata checks for Node projects
- Markdown output to stdout
- JSON output with `--json`
- No CI integration
- No GitHub API calls
- No automatic fixes

## 12. R23-B Acceptance Criteria

- `agent-cnc release-readiness` command exists
- Scanner is read-only
- Scanner does not print secret values
- Finds at least one controlled fixture BLOCKER
- Supports `--target` path
- Supports `--json` output
- Tests cover BLOCKER/WARNING/INFO findings
- Wenstar dry-run produces useful findings
- No Wenstar private data committed

## 13. Known Limitations

- Pattern-based secret scanning can produce false positives/negatives
- Scanner cannot prove all private data is absent
- Release readiness is advisory until wired into CI/release gate (R25)
- Wenstar-specific rules may not generalize to all projects
- Python backend checks are limited to file presence, not content analysis
- Some checks require project-specific policy (e.g., is this `.db` file intentional?)

## 14. Out of Scope (R23-A/R23-B)

- Automatic fixes (never implemented)
- GitHub Release creation
- CI blocking gate (R25)
- LLM-based semantic prompt review
- Database content inspection
- Cloud secret manager integration
- Legal/license advice
- Production security audit

## 15. R23 Roadmap

| Phase | Goal | Status |
|:---|:---|:---|
| R23-A | Plan | ✅ In Progress |
| R23-B | Scanner MVP | ⏳ |
| R23-C | Wenstar dry-run evidence | ⏳ |
| R23-D | Report integration | ⏳ |
| R23-E | Final evidence pack | ⏳ |
