# 06 — Developer Pain Points

Agent CNC Harness was designed to solve real problems that engineers face when supervising AI coding agents. Each pain point maps directly to a harness capability.

## The Pain Points

### 1. "AI changes too many files too fast."

AI agents can modify dozens of files in a single session. Without guardrails, engineers lose track of what changed and why.

**Solution**: `scan` command classifies every changed file by risk level. `guard` enforces plan requirements for high-risk files. The engineer sees a clear risk summary before allowing changes.

### 2. "AI touches core files without enough context."

Agents don't understand project architecture the way engineers do. They may modify a database adapter or LLM provider without understanding the blast radius.

**Solution**: `risk-map.yaml` explicitly names every S-severity file and why it matters. Workflows trigger domain-specific meters. The harness encodes architecture knowledge that agents lack.

### 3. "AI says it fixed things but cannot prove process compliance."

An agent might claim "I reviewed the changes and they look good," but there's no evidence. No plan. No guard record. No audit trail.

**Solution**: Guard history (`guard-events.jsonl`) records every guard execution. `audit` command detects when changes happened without governance. `report` Section 10 provides a complete evidence trail.

### 4. "Prompt-based rules are easy to bypass."

`.cursorrules` and `CLAUDE.md` suggestions can be ignored, creatively interpreted, or accidentally skipped. There is no enforcement mechanism — only natural language suggestions.

**Solution**: Agent CNC guard is a deterministic binary gate. High-risk change without plan → `exit(1)`. This cannot be "reasoned around" by an agent. It is a hard engineering control, not a suggestion.

### 5. "CI tells whether tests pass, not whether AI changes were governed."

CI pipelines run `npm test` and report green or red. They don't know whether the changes were planned, whether guard was executed, or whether the plan was followed.

**Solution**: `agent-cnc audit` can run in CI. It detects bypass, stale events, missing plans, and file coverage gaps. CI gate (R23+) will block PRs on governance violations, not just test failures.

### 6. "Release readiness is hard to trust."

Before shipping, engineers ask: "Is everything in order? Were all high-risk changes governed? Do we have evidence?" Answering these questions manually is exhausting and unreliable.

**Solution**: Release readiness scanner (R23+) will aggregate guard history, audit results, and evidence reports to produce a definitive release readiness assessment.

### 7. "Engineers feel mentally exhausted supervising agents."

The cognitive load of tracking AI changes, verifying plans, checking that guard was run, and manually assembling evidence drains engineering energy.

**Solution**: The harness automates governance. Guard runs automatically before high-risk changes. Audit detects post-hoc violations. Reports aggregate all evidence. The engineer's mental energy is reserved for judgment and creative decisions — not compliance paperwork.

## The Core Promise

> Agent CNC Harness absorbs the governance burden so engineers can focus on what matters: judgment, creativity, and shipping with confidence.
