// ============================================================
// Agent CNC Harness — Release Readiness Scanner
// R23-B: Read-only scanner that produces ReleaseReadinessReport
// ============================================================

import * as fs from 'node:fs';
import { runAllChecks } from './checks.js';
import { computeDecision } from './types.js';
import type { ReleaseReadinessReport, ReleaseReadinessContext } from './types.js';

export interface ScanOptions {
  targetPath: string;
  /** If true, mark as Wenstar pre-migration reconnaissance (not final evidence) */
  wenstarPreMigration?: boolean;
}

/**
 * Run the release readiness scanner against a target directory.
 * Read-only — never modifies the target.
 */
export function scanReleaseReadiness(options: ScanOptions): ReleaseReadinessReport {
  const { targetPath } = options;

  // Validate target
  let stat: fs.Stats;
  try {
    stat = fs.statSync(targetPath);
  } catch {
    return {
      decision: 'UNKNOWN',
      targetPath,
      generatedAt: new Date().toISOString(),
      summary: { blocker: 0, warning: 0, info: 0 },
      findings: [{
        id: 'TARGET_NOT_ACCESSIBLE',
        severity: 'BLOCKER',
        category: 'RELEASE_PROCESS',
        title: 'Target not accessible',
        message: `Cannot access path: ${targetPath}`,
        recommendation: 'Verify the target path exists and is readable.',
        files: [targetPath],
      }],
    };
  }

  if (!stat.isDirectory()) {
    return {
      decision: 'UNKNOWN',
      targetPath,
      generatedAt: new Date().toISOString(),
      summary: { blocker: 0, warning: 0, info: 0 },
      findings: [{
        id: 'TARGET_NOT_A_DIRECTORY',
        severity: 'BLOCKER',
        category: 'RELEASE_PROCESS',
        title: 'Target is not a directory',
        message: `The specified target ${targetPath} is not a directory.`,
        recommendation: 'Specify a valid project directory.',
        files: [targetPath],
      }],
    };
  }

  // Run all checks
  const findings = runAllChecks(targetPath);
  const decision = computeDecision(findings);

  const summary = {
    blocker: 0, warning: 0, info: 0,
  };
  for (const f of findings) {
    if (f.severity === 'BLOCKER') summary.blocker++;
    else if (f.severity === 'WARNING') summary.warning++;
    else summary.info++;
  }

  const context: ReleaseReadinessContext | undefined = options.wenstarPreMigration
    ? { wenstarPreMigration: true, finalReleaseEvidence: false }
    : undefined;

  return {
    decision,
    targetPath,
    generatedAt: new Date().toISOString(),
    summary,
    findings,
    context,
  };
}
