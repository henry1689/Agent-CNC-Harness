# Agent CNC Harness — Real Project Validation Checklist

Use this checklist when validating the harness against a real project (e.g., WenStarOS).

## Prerequisites

- [ ] Node.js >= 20 installed
- [ ] Git available
- [ ] `.agent-cnc/` directory configured for the target project
- [ ] Repository working tree is clean or has known intentional changes

## Phase 1: Environment Check

- [ ] `npm run doctor` passes with `Result: PASS`
- [ ] All 6 core YAML files exist in `.agent-cnc/`
- [ ] 7 redlines files exist and are valid YAML
- [ ] 11 workflow files exist and reference valid meter IDs
- [ ] 9 meter configs exist
- [ ] 8 golden cases exist

## Phase 2: Config Validation

- [ ] `npm run validate` passes with `Validation: PASS`
- [ ] No "Missing files" errors
- [ ] No "Invalid YAML" errors
- [ ] No "Missing fields" errors
- [ ] All meter IDs registered in harness.yaml have matching implementations

## Phase 3: Scan Verification

- [ ] `npm run scan --files <file> --offline` correctly classifies file risk level
- [ ] High-risk files (e.g., `src/webui/chat.ts`) trigger `requirePlan: YES`
- [ ] Workflow triggering works for known file patterns (e.g., `chat_ts_change`, `sqlite_change`)
- [ ] Meter aggregation from multiple workflows works correctly (dedup)
- [ ] Windows paths are normalized correctly

## Phase 4: Guard Verification

- [ ] `npm run guard --files <safe> --no-test` passes with `GATE: PASS`
- [ ] `npm run guard --files <high-risk> --no-test` fails without plan: `EXIT(1)`
- [ ] `npm run guard --files <high-risk> --plan <valid> --no-test` accepts valid plan
- [ ] `npm run guard --files <safe> --test` runs Vitest and reports results
- [ ] Guard produces `.agent-cnc/reports/evidence-report-*.md` and `.json`
- [ ] Guard produces `.agent-cnc/reports/latest.md` and `latest-result.json`

## Phase 5: Report Verification

- [ ] `npm run report` reads latest guard result and regenerates timestamped copy
- [ ] Report Markdown contains all 9 sections
- [ ] Report JSON contains `project`, `result`, `gateDecision`, `deviation`, etc.
- [ ] Missing `latest-result.json` shows friendly message

## Phase 6: TypeScript & Tests

- [ ] `npm run typecheck` passes (zero errors)
- [ ] `npm test` passes (all 202 tests)
- [ ] No agent-cnc related TypeScript errors

## Phase 7: Clean Working Tree

- [ ] No generated reports committed to git
- [ ] No `.env` or secrets in the working tree
- [ ] `git status --short` shows expected changes only

## Notes

- This checklist is designed for controlled offline validation
- No network access is required for most steps
- `--offline` flag ensures no LLM calls are made
- `--no-test` flag skips Vitest for faster iteration
