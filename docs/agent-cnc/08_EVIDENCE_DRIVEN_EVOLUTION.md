# 08 — Evidence-Driven Evolution

> **We are not just building a tool; we are growing an evidence-driven AI engineering governance system.**

> 我们不是在写一个工具，而是在培育一个证据驱动的 AI 工程治理系统。

## The Evolution Methodology

Agent CNC Harness did not emerge from a whiteboard design session. It grew through **18 rounds of task-driven development**, each producing verifiable evidence before the next round began.

### The Task Brief System

Every round of development started with a **Task Brief** (任务书) — a structured document specifying:

- Role definition (what the harness agent is expected to be)
- Task objectives
- Strict boundaries (what must not be changed)
- Phase requirements (Recon → Target Selection → Precision Spec → Change Plan → Implementation → Verification → Evidence Report)
- Success criteria
- Acceptance standards

This is not a conventional agile process. It is closer to **scientific experimentation**: hypothesis, protocol, execution, evidence, conclusion.

## The Biological Metaphor

| Biological Concept | Harness Development |
|:---|:---|
| **DNA / Growth Instructions** | Task briefs — encode what needs to grow |
| **Medical Records / Growth Evidence** | Reports — record what was done and what was learned |
| **Immune System** | Tests — validate correctness and prevent regression |
| **Real-World Training Ground** | Wenstar regressions — validate against a real codebase |
| **Maturity Markers** | Acceptance decisions — confirm readiness for next stage |

## Key Milestones

### Foundation (R1-R8)
- R1-R5: YAML → validate → load → route pipeline
- R6: Evidence report generation
- R7: Command runner
- R8: CLI parameter parsing
- Tests: 0 → 148

### CLI Testability (R9-R18)
- R9-R12: All 5 CLI commands made testable
- R13: Guard test runner injection
- R14-R16: Git providers, cwd-aware checks, changed-files injection
- R17: Meter runner injection
- R18: Test file split by subcommand
- Tests: 148 → 202

### Real-World Governance (R19-R21)
- R19: GitHub release checkpoint (v0.1.0-harness)
- R20: Practical readiness (CI, README, validation checklist)
- R21: Wenstar Governance Trial — the first real-project validation
  - R21-A: Surface validation
  - R21-B1: Wenstar-cc discovery scan
  - R21-B1.1: Config risk calibration
  - R21-B2: Deep governance trial (8 scenarios)

### Guard History & Audit (R22)
- R22-A: Guard event writer
- R22-B: Guard history store
- R22-C: Audit command MVP
- R22-D: Report integration (section 10)
- R22-E: Wenstar Scenario 8 re-validation
- Tests: 202 → 267

## The Evidence Principle

Every round produces three types of evidence:

1. **Code Evidence**: Source changes, test additions, type checking
2. **Runtime Evidence**: CLI smoke tests, Wenstar regression scans, audit results
3. **Documentation Evidence**: Evidence reports (Markdown), commit messages, task brief responses

This evidence is not optional. It is the mechanism by which the harness proves it works — and the mechanism by which it learns what to improve next.

## Why Evidence-Driven?

Without evidence, each round of development is a leap of faith. With evidence:

- Regressions are caught immediately (267 tests)
- Real-world behavior is verified (Wenstar trials)
- Audit trails exist for every governance decision (guard history)
- The harness can prove its own correctness (report section 10)

This is engineering governance applied to the governance tool itself. The harness eats its own dog food.
