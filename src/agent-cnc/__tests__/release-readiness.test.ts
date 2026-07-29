// ============================================================
// Agent CNC Harness — Release Readiness Scanner 单元测试
// R23-B: Fixture-based tests for all check categories
// ============================================================

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { scanReleaseReadiness } from '../release-readiness/scanner.js';
import { computeDecision } from '../release-readiness/types.js';

// ---- helpers ----

function makeTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'agent-cnc-rr-'));
}

function writeFile(root: string, relPath: string, content: string): void {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf-8');
}

// ============================================================
// Basic Scanner Tests
// ============================================================

describe('scanReleaseReadiness', () => {
  let tmpDir: string;
  beforeEach(() => { tmpDir = makeTempDir(); });
  afterEach(() => { fs.rmSync(tmpDir, { recursive: true, force: true }); });

  it('RR1: 最小合法项目 (README + LICENSE + package.json) → READY 或 READY_WITH_WARNINGS', () => {
    writeFile(tmpDir, 'README.md', '# Test Project\nnpm install\nnpm test');
    writeFile(tmpDir, 'LICENSE', 'MIT');
    writeFile(tmpDir, '.env.example', 'API_KEY=your_key_here');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.decision === 'READY' || report.decision === 'READY_WITH_WARNINGS').toBe(true);
    expect(report.summary.blocker).toBe(0);
  });

  it('RR2: 缺失 README → BLOCKED', () => {
    writeFile(tmpDir, 'LICENSE', 'MIT');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.decision).toBe('BLOCKED');
    expect(report.findings.some((f) => f.id === 'README_MISSING')).toBe(true);
  });

  it('RR3: .env 存在 → BLOCKED (SECRET_ENV_FILE_PRESENT)', () => {
    writeFile(tmpDir, 'README.md', '# ok');
    writeFile(tmpDir, 'LICENSE', 'MIT');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));
    writeFile(tmpDir, '.env', 'SECRET_KEY=abc123');

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.decision).toBe('BLOCKED');
    const envFinding = report.findings.find((f) => f.id === 'SECRET_ENV_FILE_PRESENT');
    expect(envFinding).toBeDefined();
    expect(envFinding!.files).toContain('.env');
  });

  it('RR4: .sqlite 数据库文件 → BLOCKED', () => {
    writeFile(tmpDir, 'README.md', '# ok');
    writeFile(tmpDir, 'LICENSE', 'MIT');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));
    writeFile(tmpDir, 'data/memory.sqlite', 'binary-data');

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.findings.some((f) => f.id === 'PRIVATE_DATABASE_FILE_PRESENT')).toBe(true);
  });

  it('RR5: runtime artifacts → WARNING', () => {
    writeFile(tmpDir, 'README.md', '# ok');
    writeFile(tmpDir, 'LICENSE', 'MIT');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));
    writeFile(tmpDir, '.agent-cnc/reports/latest-result.json', '{}');
    writeFile(tmpDir, 'error.log', 'some error');

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.findings.some((f) => f.id === 'RUNTIME_ARTIFACT_PRESENT')).toBe(true);
  });

  it('RR6: package metadata incomplete → WARNING', () => {
    writeFile(tmpDir, 'README.md', '# ok');
    writeFile(tmpDir, 'LICENSE', 'MIT');
    writeFile(tmpDir, 'package.json', JSON.stringify({}));

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.findings.some((f) => f.id === 'PACKAGE_METADATA_INCOMPLETE')).toBe(true);
  });

  it('RR7: JSON output 格式正确', () => {
    writeFile(tmpDir, 'README.md', '# ok');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));

    const report = scanReleaseReadiness({ targetPath: tmpDir });
    expect(report.decision).toBeDefined();
    expect(report.targetPath).toBe(tmpDir);
    expect(report.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}/);
    expect(Array.isArray(report.findings)).toBe(true);
  });

  it('RR8: target 不存在 → UNKNOWN', () => {
    const report = scanReleaseReadiness({ targetPath: '/nonexistent/path' });
    expect(report.decision).toBe('UNKNOWN');
  });

  it('RR9: BLOCKED → computeDecision returns BLOCKED', () => {
    const decision = computeDecision([
      { id: 'TEST', severity: 'WARNING', category: 'DOCUMENTATION', title: 'test', message: 'test', recommendation: 'fix' },
      { id: 'TEST2', severity: 'BLOCKER', category: 'SECURITY', title: 'test', message: 'test', recommendation: 'fix' },
    ]);
    expect(decision).toBe('BLOCKED');
  });

  it('RR10: 无 BLOCKER 有 WARNING → READY_WITH_WARNINGS', () => {
    const decision = computeDecision([
      { id: 'TEST', severity: 'WARNING', category: 'DOCUMENTATION', title: 'test', message: 'test', recommendation: 'fix' },
      { id: 'TEST2', severity: 'INFO', category: 'RELEASE_PROCESS', title: 'test', message: 'test', recommendation: 'fix' },
    ]);
    expect(decision).toBe('READY_WITH_WARNINGS');
  });

  it('RR11: Wenstar pre-migration context label set', () => {
    writeFile(tmpDir, 'README.md', '# ok');
    writeFile(tmpDir, 'package.json', JSON.stringify({
      name: 'test', version: '1.0.0',
      scripts: { test: 'echo ok', build: 'echo ok' },
    }));

    const report = scanReleaseReadiness({ targetPath: tmpDir, wenstarPreMigration: true });
    expect(report.context).toBeDefined();
    expect(report.context!.wenstarPreMigration).toBe(true);
    expect(report.context!.finalReleaseEvidence).toBe(false);
  });
});
