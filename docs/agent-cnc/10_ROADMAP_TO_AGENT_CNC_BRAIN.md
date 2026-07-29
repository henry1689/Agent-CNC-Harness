# 10 — Roadmap to Agent CNC Brain

The long-term direction of Agent CNC Harness is not only to control agents, but to help users clarify goals, design products, supervise implementation, and discover higher-value product directions.

## The Roadmap Layers

```
R1-R18   : Foundation + Testability
R19-R21  : Real-World Validation
R22      : Guard History & Bypass Audit
R23-R25  : Release & CI Integration
R30-R34  : Agent CNC Brain
Beyond   : Creative Discovery
```

## Current: Foundation & Real-World Validation (R1-R22)

| Phase | Key Deliverable | Status |
|:---|:---|:---|
| R1-R8 | Core engine, CLI, tests | ✅ Complete |
| R9-R18 | Full CLI testability, runner injection | ✅ Complete |
| R19-R20 | GitHub checkpoint, CI, README | ✅ Complete |
| R21 | Wenstar Governance Trial | ✅ Complete |
| R22-A | Guard Event Writer | ✅ Complete |
| R22-B | Guard History Store | ✅ Complete |
| R22-C | Audit Command MVP | ✅ Complete |
| R22-D | Report Integration (Section 10) | ✅ Complete |
| R22-E | Wenstar Scenario 8 Re-validation | ✅ Complete |

## Near-Term: Release & CI Integration (R23-R25)

### R23: Wenstar Release Readiness
- Verify all guard history, audit, and evidence for a Wenstar release
- Generate comprehensive release evidence package
- First real "governed release" milestone

### R24: Governed Fix Trial
- Use the harness to govern an actual Wenstar bug fix or feature
- Full governance loop: plan → guard → agent execution → audit → report → release

### R25: GitHub Release Gate
- CI workflow runs `agent-cnc audit` on PRs
- Block PRs with governance violations
- Auto-generate release evidence from guard history and audit results

## Mid-Term: Agent CNC Brain (R30-R34)

### R30: Agent CNC Brain
The harness develops intelligence. It uses LLMs to:

- Analyze codebase structure and suggest risk map entries
- Generate project-specific YAML standards from natural language
- Reason about change impact across multiple modules

### R31: Project Intake Analyst
- Feed the harness a codebase (or a description of one)
- Output: a draft risk-map.yaml, harness.yaml, and redlines customized to that project
- The harness "onboards" itself to new projects

### R32: YAML Standard Generator
- Natural language → structured YAML governance config
- "This project has a Python backend, a TypeScript frontend, and uses SQLite" → generates appropriate governance rules
- Reduces the manual config burden for new projects

### R33: Autonomous Agent Supervisor
- The harness runs a full governed agent session
- Engineer sets goals → harness generates plan → guard gate → agent executes → harness audits → evidence report
- Engineer reviews at key decision points, not every step

### R34: Creative Opportunity Discovery
- The harness analyzes governed project history to discover patterns
- "The last 10 high-risk changes all touched the storage layer — perhaps it's time for a refactor?"
- "Three consecutive releases modified the prompt pipeline — is there a higher-level abstraction opportunity?"
- The harness becomes a **product thinking partner**, not just a governance tool

## Beyond: Visionary Horizons

| Capability | Description |
|:---|:---|
| **Whitepaper Generator** | Auto-generate architecture whitepapers from governed project history |
| **Bluepaper Generator** | Generate technical bluepapers with evidence-backed claims |
| **Architecture Analyzer** | Deep structural analysis with governance recommendations |
| **Multi-Project Governance** | Cross-project risk comparison and standard sharing |
| **Agent Negotiation** | The harness negotiates with the engineer: "This plan is incomplete — want me to suggest the missing sections?" |
| **Creative Co-Pilot** | The harness suggests product expansions, not just governance |

## The Long Arc

```
Static Rules  →  Living Memory  →  Intelligent Brain  →  Creative Partner
   (R1)            (R22)              (R30)                (R34+)
```

The harness begins as a simple gate: "No plan, no high-risk change."  
It develops memory: guard history, audit trails, evidence reports.  
It develops intelligence: project-aware risk analysis, standard generation, agent supervision.  
It develops creativity: opportunity discovery, product thinking, architectural vision.

Each phase builds on the evidence of the previous. The harness is not designed in advance — it is grown through real governance experience.
