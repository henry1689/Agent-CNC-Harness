# WSTATE-A Wenstar 24D-to-WenState32+RelationshipState Migration Plan Report

## Summary

WSTATE-A completed a plan-only governed migration design for retiring Wenstar's legacy 24D perception/heart vector and replacing it with WenState32 (locked 32D core self-state) plus RelationshipState (6D per-subject sidecar).

The plan establishes:
- **ADR-WSTATE-001**: Do not merge relationship texture into core self-state
- **7 state spaces** with defined boundaries (WenState32, RelationshipState, BodyState, LLM Semantic, WorldObservation, Truth/WorldDomain, LineageStrand)
- **8 legacy adapters inventoried** with migration risks
- **6-phase staging** from WSTATE-A through WSTATE-F
- **25 open questions** mapped to resolution phases

## Branch

| 项 | 值 |
|:---|:---|
| Branch | `wstate-a-24d-to-wenstate32-relationshipstate-plan` |
| Base commit | `c94d0eb` (R23-B correction) |
| Latest commit | *(after WSTATE-A commit)* |

## Files Created

| 文件 | 说明 |
|:---|:---|
| `docs/wenstar/WENSTAR_24D_TO_WENSTATE32_RELATIONSHIPSTATE_MIGRATION_PLAN.md` | 25-section migration plan (548 lines) |
| `evidence/WSTATE_A_WENSTAR_STATE_MIGRATION_PLAN_REPORT.md` | This report |

## Files Modified

None (plan-only, no src changes).

## Architecture Decision Captured

| Decision | Status |
|:---|:---|
| Legacy 24D retired | ✅ Explicit (ADR-WSTATE-001) |
| WenState32 32D core | ✅ Locked, sector map defined |
| RelationshipState 6D sidecar | ✅ 6 dimensions, scoped by subject_id+world_domain+namespace |
| Relationship dimensions not merged | ✅ ADR-WSTATE-001 |
| 40D superseded | ✅ Explicitly rejected (vector merge → weighted fusion) |
| Weighted fusion retrieval | ✅ Multi-vector cosine with configurable weights |

## Input Materials Reviewed

| Material | Status |
|:---|:---|
| RelationshipState-spec-v1.md | ✅ Primary baseline (core constraints cited) |
| dim_mapping_24d_32d.ts | ✅ Legacy adapter — identified as to-be-replaced |
| BackfillGlobalUID.ts | ✅ High-risk — governance checklist defined |
| R23-B scanner report | ✅ Context cited (PRE-MIGRATION RECONNAISSANCE) |
| WenState32 spec | ✅ Sector map in §5 |
| Truth spec / world_domain | ✅ Referenced in §5 |
| Household / TXS-ID spec | ✅ Referenced in §10 |
| DNA / LineageStrand spec | ✅ LineageStrand referenced in §14 |

## Plan Coverage

| Section | Topic | Status |
|:---|:---|:---|
| §1 | Purpose | ✅ |
| §2 | Governance context | ✅ |
| §3 | ADR-WSTATE-001 | ✅ |
| §4 | Why not 40D | ✅ |
| §5 | 7 state spaces defined | ✅ |
| §6 | RelationshipState baseline | ✅ |
| §7 | 24D retirement strategy | ✅ |
| §8 | 24D dimension split mapping | ✅ (9 explicit + remaining 15D deferred) |
| §9 | WenState32 boundary rules | ✅ |
| §10 | RelationshipState boundary (6 "not" rules) | ✅ |
| §11 | BodyState boundary (pending) | ✅ |
| §12 | LLM semantic judgment boundary | ✅ |
| §13 | Legacy adapter inventory (8 items) | ✅ |
| §14 | GlobalUID backfill governance (11 rules) | ✅ |
| §15 | DB migration strategy | ✅ |
| §16 | Runtime read/write phases (5 stages) | ✅ |
| §17 | Retrieval weighted fusion formula | ✅ |
| §18 | Migration staging (WSTATE-A→F) | ✅ |
| §19 | Test strategy (13 future tests) | ✅ |
| §20 | Regression scenarios (10) | ✅ |
| §21 | Rollback strategy (7 rules) | ✅ |
| §22 | Privacy/safety constraints (8 rules) | ✅ |
| §23 | Release-readiness impact | ✅ |
| §24 | 13 acceptance criteria | ✅ |
| §25 | 8 open questions with resolution phases | ✅ |

## Validation

```text
TypeScript: PASS (zero errors)
Tests: 278/278 PASS (18 files)
CLI doctor: PASS
CLI validate: PASS
Working tree: clean (docs/evidence only)
```

## Restrictions Confirmed

```text
[x] No Wenstar runtime code modified
[x] No Agent CNC Harness src code modified
[x] No WenState32 implementation
[x] No RelationshipState implementation
[x] No relationship_states table created
[x] No DB migration executed
[x] BackfillGlobalUID not run
[x] fusion_memory.db not modified
[x] No real memory DB read
[x] No private content committed
[x] No runtime artifacts committed
[x] No R23-B scanner findings fixed
[x] No 40D implementation
[x] No tag / release created
[x] main not modified directly
```

## Final Recommendation

```
WSTATE-A Complete: YES ✅
Ready for WUID-A GlobalUID Governance: YES ✅
Ready for WSTATE-B Contracts Freeze: YES ✅
Ready for R23-C Final Release Readiness: NO — post-migration baseline only
```
