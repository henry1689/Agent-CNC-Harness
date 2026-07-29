# 05 — Industry Differentiation

Agent CNC Harness does not compete with existing tools. It fills a gap that no other tool addresses: **AI-generated code change process governance**.

## What Agent CNC Harness Is Not

| Tool Category | What It Does | Why It's Not Governance |
|:---|:---|:---|
| **Linter** (ESLint, Ruff) | Governs code shape and style | Doesn't govern who changed what, why, or whether it was planned |
| **Test framework** (vitest, jest) | Validates behavior | Doesn't validate whether the change process was governed |
| **CI pipeline** (GitHub Actions) | Runs automated workflows | Runs scripts, not governance logic; no bypass detection |
| **Code scanner** (SonarQube) | Finds bugs and vulnerabilities | Finds code issues, not process violations |
| **AI coding agent** (Claude Code, Cursor) | Writes code | Has no built-in plan enforcement, guard history, or bypass audit |
| **Prompt-only rules** (`.cursorrules`, CLAUDE.md) | Suggests constraints in natural language | Easily bypassed; produces no persistent evidence |

## The Gap That Agent CNC Fills

Linters govern **what code looks like**.  
Tests validate **whether behavior is correct**.  
CI pipelines run **automated scripts**.  
AI coding agents **generate code changes**.

None of them answer:

- Was this high-risk change planned before execution?
- Did the engineer review and approve a plan?
- Was the plan actually followed?
- Can we prove, after the fact, that governance was not bypassed?
- What guard events exist for this release?
- Are there stale, failed, or missing guard events?

**Agent CNC answers all of these questions.**

## Core Differentiators

### 1. Process Governance, Not Code Quality

Linters and tests govern code. Agent CNC governs **the process that produces the code**. This is a different layer of the stack — complementary, not competitive.

### 2. Offline Deterministic Core

The governance engine runs without network access or LLM calls. Guard, audit, and report are 100% deterministic. This means they can run in CI, in pre-commit hooks, or in air-gapped environments.

### 3. Guard History with Bypass Detection

Most governance tools are "check once and forget". Agent CNC writes persistent append-only guard events and can detect when governance was bypassed after the fact. This is the engineering equivalent of a machining log — you can audit what happened even if the operator tried to skip a step.

### 4. Project-Specific YAML Standards

Generic rules ("don't edit important files") don't work for real projects. Agent CNC uses project-specific YAML that names exact files, exact risks, exact meters, and exact workflows. It speaks the project's language, not a generic template.

### 5. Living System, Not Static Configuration

The harness is designed to grow. Guard history accumulates. Risk maps evolve. The long-term vision is an intelligent brain that learns from each governed project and becomes more capable over time.

## The Position

```
Linter    → Code shape
Tests     → Behavior correctness
CI        → Pipeline automation
Agent CNC → AI code change process governance
```

Agent CNC Harness is the missing layer between "AI writes code" and "engineering ships it safely."
