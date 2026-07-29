# 03 — Core Philosophy

## The Master Slogan

> **只烧 tokens，不烧心。**
> **Burn tokens, not your sanity.**

This single line captures the entire philosophy of Agent CNC Harness. AI agents should absorb the cost of exploration, iteration, and execution. The harness should absorb the burden of governance, evidence collection, and safety control. The engineer should retain judgment, control, and peace of mind.

## The Three-Way Contract

| Role | Responsibility |
|:---|:---|
| **AI Agent** | Absorb tokens and execution cost. Write code, run commands, iterate. |
| **Agent CNC Harness** | Absorb governance and evidence cost. Plan gates, guard history, audit, reports. |
| **Engineer** | Retains judgment, control, and final authority. Reviews plans, approves high-risk changes, inspects evidence. |

## Engineering Principles

### 1. Governance Before Execution

No high-risk change happens without a plan. No plan is accepted without required sections (修改目标, 涉及文件, 风险分析, 验证计划, 回滚方案). The guard gate is not a suggestion — it returns `exit(1)`.

### 2. Evidence Over Trust

Every guard execution is recorded. Every audit produces findings with severities. Reports contain complete guard history summaries. Trust is replaced with auditable evidence.

### 3. Offline First, Deterministic Core

The core governance engine (scan, guard, audit, report) runs offline and deterministically. No network required. No LLM dependency. LLM analysis is an enhancement layer, not a dependency.

### 4. Project-Specific, Not Generic

YAML standards (risk-map, harness, redlines, workflows, meters, golden cases) are written for each project, not downloaded from a generic template. The harness learns the project, not the other way around.

### 5. Low Friction for Low Risk

Low-risk changes pass through without friction. Tests and config changes don't require plans. The harness distinguishes between safety-critical paths and routine work.

### 6. Living, Not Static

The harness is designed to grow. Guard history accumulates. Risk maps evolve. Evidence drives improvements. The long-term vision is Agent CNC Brain — a harness intelligent enough to generate its own standards, supervise agents autonomously, and discover creative opportunities.

## Why This Philosophy Matters

Without governance, AI coding agents create fear: "What did it change? Did it skip review? Can I trust this release?"

Without evidence, engineers burn mental energy supervising every agent action.

Agent CNC Harness exists to turn that fear into confidence, and that supervision cost into peace of mind.
