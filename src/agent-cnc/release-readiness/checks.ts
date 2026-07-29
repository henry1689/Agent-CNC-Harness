// ============================================================
// Agent CNC Harness — Release Readiness Checks
// R23-B: File-based secret/private/runtime/documentation/license/config checks
// ============================================================

import * as fs from 'node:fs';
import * as path from 'node:path';
import type { ReleaseReadinessFinding, ReleaseReadinessSeverity } from './types.js';

// ---- Helpers ----

const MAX_TEXT_FILE_BYTES = 1 * 1024 * 1024; // 1MB
const IGNORE_DIRS = new Set([
  'node_modules', '.git', 'vendor', '__pycache__', '.venv', 'venv',
  'dist', 'build', 'coverage', '.next', '.cache',
]);

function scanDir(root: string, relBase = ''): string[] {
  const results: string[] = [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(path.join(root, relBase), { withFileTypes: true });
  } catch {
    return results;
  }

  for (const e of entries) {
    const rel = relBase ? `${relBase}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (IGNORE_DIRS.has(e.name)) continue;
      results.push(...scanDir(root, rel));
    } else {
      results.push(rel);
    }
  }
  return results;
}

function readTextOrNull(root: string, relPath: string): string | null {
  const full = path.join(root, relPath);
  try {
    const stat = fs.statSync(full);
    if (stat.size > MAX_TEXT_FILE_BYTES) return null;
    return fs.readFileSync(full, 'utf-8');
  } catch {
    return null;
  }
}

function making(
  id: string, severity: ReleaseReadinessSeverity,
  category: ReleaseReadinessFinding['category'],
  title: string, message: string, recommendation: string,
  files?: string[], evidence?: Record<string, unknown>,
): ReleaseReadinessFinding {
  return { id, severity, category, title, message, files, recommendation, evidence };
}

function ext(n: string): string {
  const i = n.lastIndexOf('.');
  return i >= 0 ? n.slice(i + 1).toLowerCase() : '';
}

// ---- Secret file presence ----

const SECRET_FILE_PATTERNS: Array<{ glob: string; id: string; title: string; message: string }> = [
  { glob: '.env', id: 'SECRET_ENV_FILE_PRESENT', title: '.env file present', message: 'Release candidate contains a .env file that may contain secrets.' },
  { glob: '.env.*', id: 'SECRET_ENV_VARIANT_PRESENT', title: '.env variant file present', message: 'Release candidate contains environment variant files.' },
  { glob: '*.pem', id: 'PRIVATE_KEY_FILE_PRESENT', title: 'Private key file present', message: 'Release candidate contains a .pem private key file.' },
  { glob: '*.key', id: 'PRIVATE_KEY_FILE_PRESENT', title: 'Private key file present', message: 'Release candidate contains a .key file.' },
  { glob: 'id_rsa', id: 'PRIVATE_KEY_FILE_PRESENT', title: 'SSH private key present', message: 'Release candidate contains an SSH private key.' },
  { glob: 'id_ed25519', id: 'PRIVATE_KEY_FILE_PRESENT', title: 'SSH private key present', message: 'Release candidate contains an SSH private key.' },
  { glob: 'credentials*.json', id: 'CREDENTIAL_FILE_PRESENT', title: 'Credential JSON present', message: 'Release candidate contains credential/account key files.' },
  { glob: 'service-account*.json', id: 'CREDENTIAL_FILE_PRESENT', title: 'Service account key present', message: 'Release candidate contains a service account key.' },
];

function matchGlob(filename: string, glob: string): boolean {
  if (glob === filename) return true;
  if (glob.startsWith('*.')) {
    return filename.endsWith(glob.slice(1));
  }
  if (glob === '.env.*') {
    // .env.example / .env.template are safe templates, not secrets
    if (filename === '.env.example' || filename === '.env.template') return false;
    return filename.startsWith('.env.');
  }
  if (glob.endsWith('*.json') && filename.endsWith('.json')) {
    const prefix = glob.slice(0, -5);
    const base = path.basename(filename);
    return base.startsWith(prefix);
  }
  return false;
}

export function checkSecretFiles(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root);
  const seen = new Set<string>();

  for (const f of files) {
    const name = path.basename(f);
    for (const sp of SECRET_FILE_PATTERNS) {
      if (!matchGlob(name, sp.glob)) continue;
      if (seen.has(sp.id)) {
        const prev = findings.find((x) => x.id === sp.id);
        if (prev?.files && !prev.files.includes(f)) prev.files.push(f);
        continue;
      }
      seen.add(sp.id);
      findings.push(making(sp.id, 'BLOCKER', 'SECURITY', sp.title, sp.message,
        'Remove from release and provide .env.example or equivalent template.', [f]));
    }
  }
  return findings;
}

// ---- Secret-like patterns ----

const SECRET_PATTERNS: Array<{ regex: RegExp; id: string; patternClass: string }> = [
  { regex: /sk-[A-Za-z0-9]{20,}/, id: 'OPENAI_API_KEY_PATTERN', patternClass: 'OPENAI_API_KEY' },
  { regex: /sk-[A-Za-z0-9]{20,}/, id: 'DEEPSEEK_API_KEY_PATTERN', patternClass: 'DEEPSEEK_API_KEY' },
  { regex: /ghp_[A-Za-z0-9]{36}/, id: 'GITHUB_TOKEN_PATTERN', patternClass: 'GITHUB_TOKEN' },
  { regex: /gho_[A-Za-z0-9]{36}/, id: 'GITHUB_TOKEN_PATTERN', patternClass: 'GITHUB_TOKEN' },
  { regex: /ghu_[A-Za-z0-9]{36}/, id: 'GITHUB_TOKEN_PATTERN', patternClass: 'GITHUB_TOKEN' },
  { regex: /xox[baprs]-[A-Za-z0-9-]+/, id: 'SLACK_TOKEN_PATTERN', patternClass: 'SLACK_TOKEN' },
  { regex: /AKIA[0-9A-Z]{16}/, id: 'AWS_KEY_PATTERN', patternClass: 'AWS_ACCESS_KEY' },
  { regex: /Bearer [A-Za-z0-9\-._~+/]+=*/, id: 'BEARER_TOKEN_PATTERN', patternClass: 'BEARER_TOKEN' },
];

const SKIP_PATTERN_FILES = new Set(['.json', '.lock', '.svg', '.png', '.jpg', '.woff', '.ico', '.map']);

export function checkSecretPatterns(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root);
  const matchedPatterns = new Map<string, string[]>();

  for (const f of files) {
    const e = ext(f);
    if (SKIP_PATTERN_FILES.has(`.${e}`)) continue;
    const text = readTextOrNull(root, f);
    if (!text) continue;

    for (const sp of SECRET_PATTERNS) {
      if (sp.regex.test(text)) {
        const existing = matchedPatterns.get(sp.id);
        if (existing) existing.push(f);
        else matchedPatterns.set(sp.id, [f]);
        break;
      }
    }
  }

  for (const [id, matchedFiles] of matchedPatterns) {
    const sp = SECRET_PATTERNS.find((x) => x.id === id)!;
    findings.push(making(id, 'BLOCKER', 'SECURITY',
      'Possible secret pattern detected',
      `Text files match pattern for ${sp.patternClass}. Values redacted.`,
      'Replace with environment variables or external secret management.',
      matchedFiles,
      { patternClass: sp.patternClass, redacted: true }));
  }

  return findings;
}

// ---- Private data files ----

const PRIVATE_DATA_PATTERNS: Array<{ glob: string; id: string; title: string; severity: ReleaseReadinessSeverity }> = [
  { glob: '*.sqlite', id: 'PRIVATE_DATABASE_FILE_PRESENT', title: 'SQLite database file present', severity: 'BLOCKER' },
  { glob: '*.sqlite3', id: 'PRIVATE_DATABASE_FILE_PRESENT', title: 'SQLite database file present', severity: 'BLOCKER' },
  { glob: '*.db', id: 'PRIVATE_DATABASE_FILE_PRESENT', title: 'Database file present', severity: 'BLOCKER' },
];

const PRIVATE_DATA_PREFIXES = [
  { prefix: 'conversation', id: 'CONVERSATION_LOG_PRESENT', title: 'Conversation log present' },
  { prefix: 'chat', id: 'CONVERSATION_LOG_PRESENT', title: 'Chat history present' },
  { prefix: 'memory', id: 'USER_MEMORY_FILE_PRESENT', title: 'User memory data present' },
  { prefix: 'profile', id: 'USER_PROFILE_EXPORT_PRESENT', title: 'User profile data present' },
];

export function checkPrivateData(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root);

  for (const f of files) {
    const name = path.basename(f).toLowerCase();
    const e = ext(f);

    for (const pp of PRIVATE_DATA_PATTERNS) {
      if (matchGlob(name, pp.glob)) {
        findings.push(making(pp.id, pp.severity, 'PRIVACY',
          pp.title, `Release candidate contains ${name} which may have private data.`,
          'Remove database files from release. Provide migration scripts and schema instead.', [f]));
        break;
      }
    }

    if (e === 'json') {
      for (const prefix of PRIVATE_DATA_PREFIXES) {
        if (name.startsWith(prefix.prefix)) {
          findings.push(making(prefix.id, 'BLOCKER', 'PRIVACY',
            prefix.title, `Release candidate contains ${name} which may have private data.`,
            'Remove user data files from release.', [f]));
          break;
        }
      }
    }
  }

  return findings;
}

// ---- Runtime artifacts ----

const RUNTIME_ARTIFACT_PATHS = [
  '.agent-cnc/history/guard-events.jsonl',
  '.agent-cnc/reports/latest-result.json',
  '.agent-cnc/reports/latest-scan.json',
  '.agent-cnc/reports/latest.md',
];

export function checkRuntimeArtifacts(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files: string[] = [];
  const filesystemFiles = scanDir(root);

  for (const rp of RUNTIME_ARTIFACT_PATHS) {
    if (filesystemFiles.includes(rp)) files.push(rp);
  }

  const logFiles = filesystemFiles.filter((f) => f.endsWith('.log'));
  for (const lf of logFiles) files.push(lf);

  if (files.length > 0) {
    findings.push(making('RUNTIME_ARTIFACT_PRESENT', 'WARNING', 'RUNTIME_ARTIFACT',
      'Runtime artifacts present in release candidate',
      'Generated reports, history files, or logs should not be included in releases.',
      'Remove runtime files and add to .gitignore.', files));
  }

  return findings;
}

// ---- Documentation ----

export function checkDocumentation(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root).map((f) => f.toLowerCase());

  if (!files.some((f) => f.includes('readme') || f === 'readme.md' || f === 'readme')) {
    findings.push(making('README_MISSING', 'BLOCKER', 'DOCUMENTATION',
      'README is missing', 'No README file found in release candidate.',
      'Add a README.md with project description, installation, and usage instructions.'));
  }

  return findings;
}

// ---- License ----

export function checkLicense(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root).map((f) => f.toLowerCase());

  const hasLicense = files.some((f) => f.includes('license'));
  if (!hasLicense) {
    findings.push(making('LICENSE_MISSING', 'WARNING', 'RELEASE_PROCESS',
      'License file is missing', 'No LICENSE file found.',
      'Add a LICENSE file to the project root.'));
  }

  return findings;
}

// ---- Config template ----

export function checkConfigTemplate(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root).map((f) => f.toLowerCase());

  const hasEnvExample = files.some((f) => f === '.env.example' || f === 'env.example');
  if (!hasEnvExample) {
    findings.push(making('ENV_EXAMPLE_MISSING', 'WARNING', 'CONFIGURATION',
      '.env.example is missing', 'No environment template file found.',
      'Add .env.example showing required environment variables without real values.'));
  }

  return findings;
}

// ---- Package metadata ----

export function checkPackageMetadata(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const pkgPath = path.join(root, 'package.json');

  let pkg: Record<string, unknown> | null = null;
  try {
    pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
  } catch {
    return findings; // not a Node project
  }
  if (!pkg) return findings;

  const missing: string[] = [];
  if (!pkg.name) missing.push('name');
  if (!pkg.version) missing.push('version');

  const scripts = (pkg.scripts || {}) as Record<string, string>;
  const hasTest = Object.keys(scripts).some((k) => k === 'test' || k.startsWith('test'));
  const hasBuild = Object.keys(scripts).some((k) => k === 'build' || k === 'typecheck' || k.startsWith('build'));

  if (missing.length > 0 || !hasTest || !hasBuild) {
    const msgs: string[] = [];
    if (missing.length > 0) msgs.push(`Missing fields: ${missing.join(', ')}`);
    if (!hasTest) msgs.push('No test script found');
    if (!hasBuild) msgs.push('No build/typecheck script found');

    findings.push(making('PACKAGE_METADATA_INCOMPLETE', 'WARNING', 'PACKAGE',
      'Package metadata incomplete or missing scripts',
      msgs.join('. '),
      'Add required fields to package.json and ensure test/build scripts exist.',
      undefined, { missingFields: missing, hasTest, hasBuild }));
  }

  return findings;
}

// ---- Wenstar-specific lightweight checks ----

export function checkWenstarSpecific(root: string): ReleaseReadinessFinding[] {
  const findings: ReleaseReadinessFinding[] = [];
  const files = scanDir(root);

  const isWenstar = files.some((f) =>
    f.toLowerCase().includes('wenstar') ||
    (f.includes('src/m5/') && f.includes('DeepSeek')) ||
    files.some((x) => x.includes('hermes-emotion-system')));

  if (!isWenstar) return findings;

  // LLM provider files
  const llmFiles = files.filter((f) =>
    f.includes('llm-config') || f.includes('provider') || f.includes('DeepSeek') || f.includes('m5/config'));
  if (llmFiles.length > 0) {
    findings.push(making('WENSTAR_LLM_PROVIDER_CONFIG_REVIEW_REQUIRED', 'WARNING', 'LLM_PROVIDER',
      'LLM provider config requires review',
      'Wenstar contains LLM provider configuration files that should be reviewed for embedded credentials.',
      'Remove API keys and use environment variables. Review all provider config files.',
      llmFiles));
  }

  // Prompt files
  const promptFiles = files.filter((f) =>
    f.includes('prompt') || f.includes('prompts/'));
  if (promptFiles.length > 0) {
    findings.push(making('WENSTAR_PROMPT_SAFETY_REVIEW_REQUIRED', 'WARNING', 'PROMPT_SAFETY',
      'Prompt files require safety review',
      'Wenstar contains prompt files that may embed private data or sensitive defaults.',
      'Review prompt files for embedded secrets or private data.', promptFiles));
  }

  // Python backend
  const pythonConfigFiles = files.filter((f) =>
    f.startsWith('bionic-') && (f.endsWith('.py') || f.endsWith('.env') || f.endsWith('.yml')));
  if (pythonConfigFiles.length > 0) {
    findings.push(making('WENSTAR_PYTHON_BACKEND_CONFIG_REVIEW_REQUIRED', 'WARNING', 'CONFIGURATION',
      'Python backend config requires review',
      'Wenstar Python backend configuration files should be reviewed for secrets and safe defaults.',
      'Review Python config for embedded credentials.', pythonConfigFiles));
  }

  // 40D migration context (informational)
  const has40DContext = files.some((f) =>
    f.includes('24D') || f.includes('40D') || f.includes('vector') || f.includes('bionic-perception'));
  if (has40DContext) {
    findings.push(making('WENSTAR_40D_MIGRATION_CONTEXT_PRESENT', 'INFO', 'RELEASE_PROCESS',
      '40D migration context detected',
      'Wenstar has 24D→40D migration-sensitive files. This is a pre-migration snapshot, not a final release candidate.',
      'Complete 40D migration before final release readiness assessment.'));
  }

  return findings;
}

// ---- Run all checks ----

export function runAllChecks(root: string): ReleaseReadinessFinding[] {
  return [
    ...checkSecretFiles(root),
    ...checkSecretPatterns(root),
    ...checkPrivateData(root),
    ...checkRuntimeArtifacts(root),
    ...checkDocumentation(root),
    ...checkLicense(root),
    ...checkConfigTemplate(root),
    ...checkPackageMetadata(root),
    ...checkWenstarSpecific(root),
  ];
}
