# 07 — Living Harness

This is the signature document of Agent CNC Harness. It describes the long-term vision that separates this project from every static governance tool.

## The Harness Is Living

> **Agent CNC Harness is not a dead rules engine. It is designed to be a living, learning, evolving governance system.**

> 它不是死规则，而是会随着项目、证据和大模型能力一起成长的治理生命体。

## What "Living" Means

A static governance tool has fixed rules. You write a config file, and it checks the same things forever. It never learns. It never improves. It never understands your project better over time.

A living harness is different:

### 1. It Learns From Projects

Every time the harness runs on a real project, it accumulates guard history. It sees which files are changed most often. It sees which meters fail. It sees which plans are written. Over time, it can:

- Suggest risk map refinements based on observed change patterns
- Recommend new meter rules for frequently-changed ungoverned files
- Identify "blind spots" where risk classification is too coarse

### 2. It Evolves From Evidence

The harness doesn't just run — it produces evidence. Guard events. Audit findings. Reports. This evidence feeds back into the system:

- R22-B guard history → R22-C audit command → R22-D report section 10
- R21 Wenstar trial evidence → R21-B1 discovery scan → R21-B1.1 config calibration
- Each iteration builds on the evidence of the previous

### 3. It Has Memory

`guard-events.jsonl` is the harness's memory. It remembers every guard execution, every PASS/FAIL, every plan status, every file fingerprint. This memory enables:

- Post-hoc audit of any change
- Detection of stale or bypassed governance
- Historical trend analysis (frequency of high-risk changes, pass/fail ratios)

### 4. It Uses LLMs as a Brain (Future)

The harness's deterministic core handles governance. But the harness can also use LLMs for higher-level intelligence:

- **Project Intake Analysis**: Read a codebase and suggest the right risk-map entries
- **YAML Standard Generation**: Generate project-specific harness config from natural language
- **Creative Discovery**: Find product opportunities by understanding the codebase structure
- **Agent Supervision**: Guide coding agents through multi-step governed sessions

### 5. It Can Negotiate Goals (Future)

In the Agent CNC Brain vision, the harness doesn't just enforce rules — it engages in goal-oriented reasoning:

- "You want to refactor the storage layer? Here are the high-risk files. Here's the plan template. Let me pre-scan the affected workflows."
- "This change pattern suggests you might want to also update the migration scripts. Want me to add them to the plan?"

### 6. It Can Supervise Agents Autonomously (Future)

The harness can run a fully governed agent session: pre-scan, plan generation, guard gate, agent execution, post-change audit, report generation — all with the engineer reviewing at key decision points rather than micro-managing every step.

## The Growth Path

```
R1-R20   : Static governance (scan, guard, report)
R21-B2   : Real-world governance trial (Wenstar)
R22-A-D  : Guard history + audit + report evidence
R23-R25  : CI gate, release readiness, GitHub integration
R30-R34  : Agent CNC Brain — intelligent supervision
Beyond   : Creative discovery, multi-project, autonomous governance
```

## The Living System Metaphor

Think of Agent CNC Harness as a **growing organism**:

| Biological Metaphor | Harness Implementation |
|:---|:---|
| DNA | Task briefs and growth instructions |
| Senses | `scan` — perceives the codebase state |
| Immune System | Tests — validates correctness |
| Memory | Guard history — remembers what happened |
| Reflexes | Guard gates — automatic safety responses |
| Medical Records | Reports — evidence of health and history |
| Learning | Risk map refinement, config calibration |
| Brain (future) | Agent CNC Brain — LLM-powered intelligence |

The harness starts as a simple reflex system (scan → guard → report), grows a memory (guard history), develops the ability to audit its own past (bypass detection), and eventually grows a brain that can reason about projects, generate standards, and supervise agents autonomously.
