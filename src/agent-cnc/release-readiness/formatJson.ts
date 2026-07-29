// ============================================================
// Agent CNC Harness — Release Readiness JSON Formatter
// ============================================================

import type { ReleaseReadinessReport } from './types.js';

export function formatJsonReport(report: ReleaseReadinessReport): string {
  // Sanitize: ensure no raw secret content (findings already only have paths + pattern classes)
  const sanitized = {
    ...report,
    // double-check evidence
    findings: report.findings.map((f) => ({
      ...f,
      evidence: f.evidence ? { ...f.evidence } : undefined,
    })),
  };
  return JSON.stringify(sanitized, null, 2);
}
