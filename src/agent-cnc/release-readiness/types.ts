// ============================================================
// Agent CNC Harness — Release Readiness Types
// R23-B: Release readiness scanner schema
// ============================================================

export type ReleaseReadinessDecision =
  | 'READY'
  | 'READY_WITH_WARNINGS'
  | 'BLOCKED'
  | 'UNKNOWN';

export type ReleaseReadinessSeverity = 'BLOCKER' | 'WARNING' | 'INFO';

export type ReleaseReadinessCategory =
  | 'SECURITY'
  | 'PRIVACY'
  | 'RUNTIME_ARTIFACT'
  | 'DOCUMENTATION'
  | 'CONFIGURATION'
  | 'BUILD'
  | 'TEST'
  | 'CI'
  | 'PACKAGE'
  | 'LLM_PROVIDER'
  | 'PROMPT_SAFETY'
  | 'RELEASE_PROCESS';

export interface ReleaseReadinessFinding {
  id: string;
  severity: ReleaseReadinessSeverity;
  category: ReleaseReadinessCategory;
  title: string;
  message: string;
  files?: string[];
  recommendation: string;
  evidence?: Record<string, unknown>;
}

export interface ReleaseReadinessSummary {
  blocker: number;
  warning: number;
  info: number;
}

export interface ReleaseReadinessContext {
  wenstarPreMigration?: boolean;
  finalReleaseEvidence?: boolean;
}

export interface ReleaseReadinessReport {
  decision: ReleaseReadinessDecision;
  targetPath: string;
  generatedAt: string;
  summary: ReleaseReadinessSummary;
  findings: ReleaseReadinessFinding[];
  context?: ReleaseReadinessContext;
}

/** Compute final decision from findings */
export function computeDecision(
  findings: ReleaseReadinessFinding[],
): ReleaseReadinessDecision {
  let hasBlocker = false;
  let hasWarning = false;
  for (const f of findings) {
    if (f.severity === 'BLOCKER') hasBlocker = true;
    if (f.severity === 'WARNING') hasWarning = true;
  }
  if (hasBlocker) return 'BLOCKED';
  if (hasWarning) return 'READY_WITH_WARNINGS';
  return 'READY';
}
