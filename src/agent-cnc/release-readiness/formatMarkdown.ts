// ============================================================
// Agent CNC Harness — Release Readiness Markdown Formatter
// ============================================================

import type { ReleaseReadinessReport } from './types.js';

export function formatMarkdownReport(report: ReleaseReadinessReport): string {
  const lines: string[] = [];

  // Pre-migration context header
  if (report.context?.wenstarPreMigration) {
    lines.push('> ⚠️ **PRE-MIGRATION RECONNAISSANCE**');
    lines.push('> This is NOT final release readiness evidence.');
    lines.push('> Post-40D migration assessment is required for a real release readiness claim.');
    lines.push('');
  }

  lines.push('# Release Readiness Report');
  lines.push('');

  // Header
  lines.push(`- **Target:** ${report.targetPath}`);
  lines.push(`- **Decision:** ${report.decision}`);
  lines.push(`- **Generated:** ${report.generatedAt}`);
  lines.push('');

  // Summary
  lines.push('## Summary');
  lines.push('');
  lines.push('| Severity | Count |');
  lines.push('|:---|---:|');
  lines.push(`| BLOCKER | ${report.summary.blocker} |`);
  lines.push(`| WARNING | ${report.summary.warning} |`);
  lines.push(`| INFO | ${report.summary.info} |`);
  lines.push('');

  if (report.findings.length === 0) {
    lines.push('_No findings._');
    lines.push('');
    return lines.join('\n');
  }

  // Findings
  lines.push('## Findings');
  lines.push('');

  const severities: Array<'BLOCKER' | 'WARNING' | 'INFO'> = ['BLOCKER', 'WARNING', 'INFO'];
  const icons: Record<string, string> = { BLOCKER: '🔴', WARNING: '🟡', INFO: 'ℹ️' };

  for (const sev of severities) {
    const matches = report.findings.filter((f) => f.severity === sev);
    if (matches.length === 0) continue;

    for (const f of matches) {
      lines.push(`### ${icons[sev]} ${f.id} [${f.severity}]`);
      lines.push('');
      lines.push(`- **Category:** ${f.category}`);
      lines.push(`- **Title:** ${f.title}`);
      lines.push(`- **Message:** ${f.message}`);
      if (f.files && f.files.length > 0) {
        lines.push(`- **Files:**`);
        for (const p of f.files) lines.push(`  - \`${p}\``);
      }
      lines.push(`- **Recommendation:** ${f.recommendation}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}
