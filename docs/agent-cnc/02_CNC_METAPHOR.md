# 02 — CNC Metaphor

CNC is not a marketing word. It is the engineering governance metaphor that shaped every design decision in Agent CNC Harness.

## The Manufacturing Analogy

In traditional manufacturing, CNC (Computer Numerical Control) machines operate on a simple principle:

> Before the tool touches the material, the program is written, the toolpath is planned, the parameters are set, and the operator has reviewed everything.

Agent CNC Harness applies this exact discipline to AI-assisted software engineering.

## The Governance Mapping

| CNC Concept | Harness Implementation |
|:---|:---|
| **Material** | The codebase — the "raw material" being shaped |
| **Blueprint** | Requirement, issue, or engineering task |
| **Toolpath** | Engineering plan (`.agent-cnc/reports/current-plan.md`) |
| **CNC Program** | Agent execution steps, guided by harness |
| **Cutting Tool** | Editing, shell commands, tests, git operations |
| **Pre-flight Check** | `agent-cnc scan` + `agent-cnc guard` |
| **Safety Interlock** | Gate: no plan → no high-risk change |
| **Machining Log** | Guard history (`guard-events.jsonl`) |
| **Quality Inspector** | `agent-cnc audit` — detects bypass, stale events, plan gaps |
| **Factory Report** | `agent-cnc report` — Section 10: Guard History / Bypass Audit |
| **Final QC** | Release readiness scanner (R23+), CI gate (R23+) |

## Why This Metaphor Works

1. **It's familiar**. Engineers in every discipline understand that controlled operations require planning, verification, and documentation.

2. **It's honest**. CNC doesn't pretend to be AI or magic — it's disciplined automation. The harness doesn't pretend to replace human judgment — it enforces engineering discipline.

3. **It scales**. A CNC machine can mill one part or a thousand. The harness can govern one change or an entire release cycle.

4. **It records**. Every machining operation is logged. Every guard execution is recorded. Audit trails are not optional — they're built in.

## The Operator

In manufacturing, the CNC operator sets up the machine, loads the program, monitors the run, and inspects the output. The operator does not manually carve every piece — that's the machine's job.

In Agent CNC, **the engineer is the operator**. The AI agent is the machine. The harness provides the control panel, the safety interlocks, the log book, and the inspection report. The engineer retains judgment, oversight, and final approval.
