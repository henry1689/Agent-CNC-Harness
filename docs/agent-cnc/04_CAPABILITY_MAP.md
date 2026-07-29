# 04 — Capability Map

## Current Capabilities (R22-D)

### CLI Commands

| Command | Function | Status |
|:---|:---|:---|
| `doctor` | Environment health check (Node, git, tsc, vitest, config files) | ✅ R9 |
| `validate` | YAML config validation (schema, cross-references, meter registry) | ✅ R9 |
| `scan` | Risk routing — classify changed files as HIGH/MEDIUM/LOW, trigger workflows | ✅ R9-R16 |
| `guard` | Gate check — validate config, assess risk, enforce plan requirement, run meters, generate report | ✅ R10-R17 |
| `report` | Evidence report generation — 10 sections including guard history audit | ✅ R6, R11, R22-D |
| `audit` | Post-change bypass detection — 6 finding types, exit codes 0/1 | ✅ R22-C |

### Risk & Governance

| Capability | Status |
|:---|:---|
| Risk routing (HIGH/MEDIUM/LOW via risk-map.yaml) | ✅ |
| Config keyword-based risk classification (30+ semantic keywords) | ✅ R21-B1.1 |
| Workflow triggering with meter aggregation | ✅ |
| Plan enforcement (5 required sections, plan file check) | ✅ |
| Meter execution (9 meter types: prompt, mode, uuid, fg, persist, llm, behavior, trace, python) | ✅ |
| Deviation vector computation | ✅ |
| Gate decision with block reasons | ✅ |
| CI-test runner injection (mockable runTypeCheck, runVitest) | ✅ R13 |
| Git changed-files provider injection (mockable getChangedFiles, getChangedFilesSince) | ✅ R14-R15 |
| Guard history event writing (JSONL, append-only) | ✅ R22-A |
| Guard history store (read, parse, filter, sort, summarize) | ✅ R22-B |
| Bypass audit (NO_GUARD_EVENT, GUARD_FAILED, PLAN_MISSING, FILES_MISMATCH, STALE_GUARD_EVENT, UNKNOWN_HISTORY) | ✅ R22-C |
| Report Section 10 — Guard History / Bypass Audit | ✅ R22-D |

### Git Integration

| Capability | Status |
|:---|:---|
| Changed files detection (staged + unstaged + untracked) | ✅ |
| `--base` ref comparison | ✅ |
| `--files` explicit file list | ✅ |
| cwd-aware git checks (isGitRepo, isGitAvailable) | ✅ R16 |

### Config & Standards

| Capability | Status |
|:---|:---|
| YAML-based configuration (28 files: config, harness, risk-map, redlines, workflows, meters, golden) | ✅ |
| Config validation with cross-reference checking | ✅ |
| CLI runtime injection (CliRuntime interface with 8 methods) | ✅ |

### Testability

| Capability | Status |
|:---|:---|
| Full CLI command testability (5/5 commands covered) | ✅ R9-R12 |
| TestRuntime with 10+ mock fields | ✅ |
| Fixture helpers for temp projects | ✅ |
| 267 tests, 17 test files, TypeScript PASS | ✅ |

## Future Capabilities

### Near-Term (R23-R25)

| Capability | Description |
|:---|:---|
| Release readiness scanner | Verify all evidence before tagging a release |
| CI gate | Run guard/audit in GitHub Actions, block PRs on failure |
| GitHub release gate | Automatically validate release tags against harness evidence |

### Mid-Term (R30-R34)

| Capability | Description |
|:---|:---|
| Agent CNC Brain | LLM-powered project analysis and supervision |
| Project intake analyst | Auto-generate risk-map, redlines, and harness config from a codebase |
| YAML standard generator | Create project-specific governance YAML from natural language descriptions |
| Autonomous agent supervisor | Supervise coding agents through full governed sessions |
| Creative opportunity discovery | Analyze codebase evolution to suggest product improvements |

### Long-Term

| Capability | Description |
|:---|:---|
| Whitepaper generator | Generate architecture whitepapers from governed project history |
| Bluepaper generator | Generate technical bluepapers with evidence-backed claims |
| Architecture analyzer | Deep structural analysis with governance recommendations |
| Multi-project governance | Cross-project risk comparison and standard sharing |
