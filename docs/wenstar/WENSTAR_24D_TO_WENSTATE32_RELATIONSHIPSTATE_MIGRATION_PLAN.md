# WSTATE-A Wenstar 24D-to-WenState32+RelationshipState Governed Migration Plan

## 1. Purpose

Define a governed migration plan for retiring Wenstar's legacy 24D perception/heart vector and replacing it with:

```
WenState32 — locked 32D core self-state vector
+
RelationshipState — 6D per-subject relationship sidecar
```

This is a **structural state architecture migration**, not a simple vector length refactor. It affects storage, retrieval, LLM judgment, body-state signal routing, and audit logging.

## 2. Current Governance Context

```
R22 closed.
R23-A passed.
R23-B release-readiness scanner MVP completed.
R23-C final Wenstar readiness deferred until post-state-architecture migration baseline.
```

All Wenstar scans before WSTATE migration are **PRE-MIGRATION RECONNAISSANCE** only. They are not final release readiness evidence.

## 3. Final Architecture Decision

### ADR-WSTATE-001: Do Not Merge Relationship Texture Into Core Self-State

**Status:** ACCEPTED

**Decision:**
- Legacy 24D is retired.
- WenState32 is the locked 32D core self-state vector.
- RelationshipState is a 6D per-subject sidecar.
- Relationship dimensions are **not** merged into WenState32.
- No 38D or 40D merged vector is adopted.

**Rationale:**
Relationship texture (intimacy, dependency, possessiveness, trust, rapport, emotional_bond) is subject-specific. It requires its own lifecycle, audit log, namespace/world_domain isolation, and independent update rules. Storing it inside the core self-state vector would:
- Pollute the "我怎么样" (self-state) signal with "我和某主体之间怎么样" (relational) texture
- Make per-subject isolation impossible
- Complicate audit logging and rollback
- Confuse retrieval (self-similarity vs relational similarity)

## 4. Why This Is Not 40D

A previous 40D fusion concept existed. It is **superseded**.

The 40D approach attempted to merge self-state (32D), relationship (6D), and environmental context (2D) into a single fused vector for retrieval. This was rejected because:

1. Relationship texture is subject-specific — merging it into a global vector loses subject scoping
2. The fused vector cannot answer "what is my relationship with X" without recomputing everything
3. Updates require full vector recomputation even for single-subject changes
4. Audit trails become ambiguous (which subject caused the change?)

**Replacement:** Weighted fusion at retrieval time, not vector merging at storage time (see §17).

## 5. State Spaces and Responsibilities

### WenState32 — Core Self-State

```
"我怎么样" — What is my state, independent of any specific subject.
32D, permanently locked.
```

| Sector | Dimensionality | Responsibility |
|:---|:---|:---|
| S0-S3 | ~20D | Core self-state (energy, mood, stability, fatigue, etc.) |
| S4 | ~4D | Generalized social positioning (not per-subject) |
| S5-S7 | ~8D | Cognitive/emotional meta-state |

**Boundary rule:** WenState32 sector 4 describes generalized social positioning, not relationship texture with a specific subject. Per-subject closeness belongs to RelationshipState.

### RelationshipState — 6D Per-Subject Sidecar

```
"我和某个主体之间怎么样" — What is my relationship with a specific subject.
6D, per-subject, scoped by subject_id + world_domain + namespace.
```

| Dimension | Range | Description |
|:---|:---|:---|
| `emotional_bond` | [-1, +1] | Depth and warmth of emotional connection |
| `intimacy` | [0, 1] | Psychological and behavioral closeness |
| `dependency` | [-1, +1] | Reliance and need for the subject |
| `possessiveness` | [0, 1] | Desire for exclusivity and ownership |
| `trust` | [-1, +1] | Confidence in reliability and goodwill |
| `rapport` | [0, 1] | Conversational flow and synergy |

**Primary baseline:** `RelationshipState-spec-v1.md`

### BodyState — Bodily/Physiological State

Pending specification. Targets:
- `sexual_attraction` bodily component
- `sensory_craving` / tactile sensitivity
- Yaoling somatic channels (yaoyao perception array)

Must **not** overwrite RelationshipState directly. May emit calibrated events that trigger RelationshipState updates.

### LLM Semantic Judgment Layer

`sincerity`, `moral_judgment`, `humor` are not persistent state dimensions.

Rules:
1. LLM may classify event semantics
2. LLM must not directly output floats into RelationshipState
3. LLM semantic outputs must pass through rules/calibration if they drive updates
4. M5/P4 semantic judgment should be feature-gated if introduced after initial migration

### WorldObservationState / YaoGuangEnv6D

Environment/time/space context used in retrieval or PFC threshold adjustment. Not part of RelationshipState.

## 6. RelationshipState Baseline

**`RelationshipState-spec-v1.md` is the primary baseline.**

Core constraints:
1. `relationship_states` table independent from `entity_relations` and `memories`
2. `relationship_state_log` required for every update
3. No direct DB mutation without log
4. No LLM direct float writes
5. No cross-subject reuse
6. No sandbox writes into default namespace
7. RelationshipState is not an identity or permission boundary

## 7. 24D Retirement Strategy

```
Legacy 24D perception_json:
  - Preserved during transition (v1 legacy input)
  - New state migrates to WenState32 + RelationshipState
  - BodyState/semantic layer split as appropriate
  - Not deleted until migration acceptance and rollback path are proven
  - Not the final runtime state standard
```

## 8. 24D Dimension Split Mapping

| Legacy 24D Dimension | Target |
|:---|:---|
| `intimacy` | → RelationshipState.intimacy + RelationshipState.emotional_bond |
| `dependency` | → RelationshipState.dependency |
| `possessiveness` | → RelationshipState.possessiveness |
| `energy_merge` | → RelationshipState.rapport |
| `sexual_attraction` | → BodyState physiological arousal (TBD) + RelationshipState intimacy/rapport update trigger only |
| `sensory_craving` | → BodyState tactile/sensory sensitivity (TBD) |
| `sincerity` | → LLM semantic judgment layer |
| `moral_judgment` | → LLM semantic/value judgment layer |
| `humor` | → LLM context/semantic understanding layer |
| Remaining 15 legacy 24D dimensions | → Corresponding WenState32 slots |

**Note:** Exact remaining 15D-to-WenState32 mapping must be frozen in WSTATE-B (contract freeze phase).

## 9. WenState32 Boundary

```
WenState32 is core self-state only.
```

Boundary rules:
1. WenState32 sector 4 describes generalized social positioning, not relationship texture with a specific subject.
2. Per-subject closeness belongs to RelationshipState.
3. WenState32 and RelationshipState evolve independently.
4. Retrieval must tolerate missing RelationshipState (weight → 0).

## 10. RelationshipState Boundary

RelationshipState is **not**:
- Objective relationship fact (that's entity_relations)
- Identity proof (that's TXS-ID / Household)
- Temporary emotion (that's emotion_vector / per-event affective tag)
- Semantic judgment (that's LLM layer)
- Memory content (that's memories)
- Body state (that's BodyState)

RelationshipState must always be scoped by:
```
subject_id + world_domain + namespace
```

## 11. BodyState Boundary (Pending)

BodyState requirements:
1. Receives `sexual_attraction` bodily component
2. Receives `sensory_craving` / tactile sensitivity
3. May receive Yaoling somatic channels
4. Must not overwrite RelationshipState directly
5. May emit calibrated events that trigger RelationshipState updates

BodyState spec should be started before or alongside implementation phases involving `sexual_attraction` / `sensory_craving` migration.

## 12. LLM Semantic Judgment Boundary

```
sincerity, moral_judgment, humor are NOT persistent state dimensions.
```

Rules:
1. LLM may classify event semantics
2. LLM must NOT directly output floats into RelationshipState
3. LLM semantic outputs must pass through rules/calibration if they drive updates
4. M5/P4 semantic judgment should be feature-gated if introduced after initial migration

## 13. Legacy Adapter Inventory

| Asset | Current Role | Migration Risk |
|:---|:---|:---|
| `dim_mapping_24d_32d.ts` | 24D ↔ 32D bridge | 24D/32D naming ambiguity; must be replaced by canonical split mapping |
| `SensationAdapter` | Somatic → heart adapter | Should route to BodyState, not heart directly |
| `Heart24D` | Legacy 24D heart | NOT the final runtime standard; to be retired |
| `YaoLingSomatic32` | Yaoling 32D somatic | NOT necessarily WenState32; verify intent |
| `YaoGuangEnv6D` | Environment 6D | Not part of RelationshipState |
| `PFC threshold adjustment` | Context gating | Review trigger direction |
| `mapSomaticToHeart` | Somatic→heart bridge | Body-derived signal must not directly overwrite RelationshipState |
| `mapEnvToThresholdAdjustments` | Env→PFC bridge | Review threshold direction |

Risk flags:
1. 24D/32D naming ambiguity must be resolved
2. Heart24D should not be treated as final runtime standard
3. YaoLingSomatic32 naming may cause confusion with WenState32
4. Body-derived intimacy signal must not directly overwrite RelationshipState.intimacy
5. PFC trigger threshold direction must be reviewed
6. Weighted/max aggregation semantics across somatic/env signals must be reviewed

## 14. GlobalUID Backfill Governance Dependency

`BackfillGlobalUID.ts` is a high-risk migration input. It is foundational for:
- Memory migration
- RelationshipState triggers
- LineageStrand link integrity
- Audit trail comprehensiveness

**BackfillGlobalUID must NOT be run as-is against a real database.**

Required governance before execution:
1. Dry-run by default
2. Explicit `--apply` flag
3. `--db` path required
4. Automatic backup before mutation
5. Schema compatibility pre-check
6. Duplicate GlobalUID pre/post detection
7. Transaction wrapper
8. Deterministic UID format validation
9. Evidence report output
10. No private content logging
11. Synthetic fixture tests before real DB

## 15. Database Migration Strategy (Plan-Only)

Candidate storage:
```
relationship_states          — current RelationshipState per subject
relationship_state_log        — append-only audit log
wenstate_json_v2 or equivalent — WenState32 storage
legacy perception_json         — retained during transition
```

Rules:
1. Do not overwrite legacy `perception_json`
2. Read new state first when available
3. Fallback to legacy mapping during transition
4. Rollback possible by disabling new read path
5. No real DB migration before WUID/WSTATE implementation phase

## 16. Runtime Read/Write Strategy

| Phase | Read | Write | Fallback |
|:---|:---|:---|:---|
| 1 | Legacy only | Legacy only | N/A |
| 2 | New first, legacy fallback | New writes | Yes |
| 3 | New only | New only | Disabled |
| 4 | New only (optional fallback) | New only | Retained |
| 5 | New only | New only | Removed |

Phase 1 is current state. Phases 2-5 are implementation phases (not WSTATE-A).

## 17. Retrieval Weighted Fusion Strategy

```
similarity =
    w_wen * cosine(WenState32, query_WenState32)
  + w_rel * cosine(RelationshipState, query_RelationshipState)
  + optional w_body * cosine(BodyState, query_BodyState)
  + optional w_world * cosine(WorldObservationState, query_WorldObservationState)
```

Rules:
1. No raw cosine between legacy 24D and WenState32 (different spaces)
2. No merged 38D/40D vector
3. RelationshipState only used when `subject_id + world_domain + namespace` matches
4. Missing RelationshipState → w_rel = 0, remaining weights renormalized if needed
5. Factual search may use w_rel = 0
6. Default weights TBD in WSTATE-E

## 18. Migration Staging Plan

```
WSTATE-A (this phase): Plan only — architecture decision, boundaries, staging

WUID-A: Govern GlobalUID backfill
  - Make migration dry-run/backup/evidence-protected
  - Synthetic fixture tests

WSTATE-B: Contract freeze
  - Freeze WenState32 final 32D contract and remaining 15D mapping
  - Freeze RelationshipState DDL and type contracts
  - No real DB migration

WSTATE-C: Mapping utilities
  - Implement 24D split mapping utilities
  - Synthetic fixture dry-runs
  - No private content output

WSTATE-D: Storage transition
  - Read/write path implementation
  - relationship_state_log enforcement
  - No direct DB write bypass

WSTATE-E: Retrieval fusion
  - Weighted fusion implementation
  - Subject/world/namespace isolation tests
  - Regression evidence

WSTATE-F: Post-migration baseline
  - Acceptance evidence
  - Only then: R23-C final release readiness dry-run
```

## 19. Test Strategy

Future implementation tests (not WSTATE-A):

1. 24D split mapping correctness (legacy → WenState32 + RelationshipState)
2. RelationshipState value range bounds
3. `subject_id` isolation (state A ≠ state B)
4. `world_domain` isolation
5. `namespace` sandbox isolation
6. No RelationshipState update without log entry
7. No LLM direct float write bypass
8. BodyState trigger does not directly overwrite RelationshipState
9. Missing RelationshipState → graceful fallback
10. No 24D/32D cross-space cosine
11. GlobalUID backfill dry-run fixture
12. Duplicate GlobalUID detection
13. Secret/private memory content never logged

## 20. Regression Scenarios

Synthetic fixtures only:

1. Partner emotional memory retrieval
2. Family member memory retrieval
3. Factual/knowledge memory retrieval (no relationship context)
4. Sandbox narrative memory retrieval
5. Relationship conflict memory (negative state)
6. Promise/trust-related memory
7. Intimacy/rapport event → state update
8. Body-derived arousal event → BodyState update + RelationshipState trigger
9. Dormant/archived relationship state (no recent interaction)
10. Missing `subject_id` → graceful fallback

## 21. Rollback Strategy

1. Retain `perception_json` (never delete during migration)
2. Retain original DB backups
3. Keep new state tables additive (no destructive migration)
4. Disable new read path by feature flag/config
5. Fallback to legacy read/mapping path
6. Never delete legacy data until final acceptance
7. Rollback evidence: count of records written vs rolled back, no private content

## 22. Privacy and Safety Constraints

```
Rules for all WSTATE phases:
  1. No real memory DB committed
  2. No conversation logs committed
  3. No user profile / private memory content in evidence
  4. No secret values printed
  5. Migration reports use counts/IDs only
  6. Synthetic fixtures for all tests
  7. No direct modifications to production DB
  8. No BackfillGlobalUID execution in WSTATE-A
```

## 23. Release-Readiness Impact

```
R23-B scanner: Complete ✅
R23-C final Wenstar readiness: Deferred ⏳
Current Wenstar scans: PRE-MIGRATION RECONNAISSANCE only
Final R23-C: Only after WSTATE-F post-migration baseline
```

## 24. Acceptance Criteria for WSTATE-A

```
[x] Migration plan exists (this document)
[x] RelationshipState baseline (spec-v1) referenced
[x] 24D retirement is explicit
[x] 40D is explicitly superseded (ADR-WSTATE-001)
[x] 24D split mapping documented
[x] BodyState and LLM semantic boundaries documented
[x] Legacy adapter inventory documented
[x] GlobalUID governance dependency documented
[x] DB / read-write / retrieval strategies documented
[x] Staged plan (WUID-A through WSTATE-F) exists
[x] Test / regression / rollback / privacy sections exist
[x] No implementation code changed
[x] No DB migration executed
[ ] Validation passes (WSTATE-A evidenced by this document + evidence report)
```

## 25. Open Questions

| # | Question | Resolution Phase |
|:---|:---|:---|
| 1 | Exact remaining 15D → WenState32 mapping | WSTATE-B |
| 2 | Final WenState32 storage field name | WSTATE-B |
| 3 | BodyState specification schedule | WSTATE-B/C |
| 4 | `related_subjects` memory field design | WSTATE-C |
| 5 | Exact LineageStrand `RelationEvolutionNode` schema | WSTATE-C |
| 6 | GlobalUID final format validation | WUID-A |
| 7 | Feature flag naming for new state read path | WSTATE-D |
| 8 | Whether legacy Heart24D adapters are deprecated or retained as compatibility bridges | WSTATE-B |

---

## Document Status

```
Phase: WSTATE-A
Version: 1.0
Status: PLAN COMPLETE
Next: WUID-A — GlobalUID Backfill Governance
```
