# R22 Guard History & Bypass Audit Plan

## Executive Summary

R21-B2 Scenario 8 暴露了一个明确的治理缺口：Agent CNC Harness 可以在事后扫描检测到 HIGH risk 变更，但**无法证明修改前 guard 是否被执行过**。这意味着 Claude Code（或任意执行者）可以在不通过 guard gate 的情况下修改高风险文件，而 harness 无法在审计中发现此行为。

R22 目标：为 Agent CNC Harness 增加 **Guard History**（附录写入）和 **Bypass Audit**（后置审计）能力，形成完整的工程证据链。

### 核心设计

```
guard 执行 → write guard event → guard-events.jsonl
post-change  → audit command    → compare changed files vs history
             → bypass findings   → report / gate decision
```

### 预期效果

- R21 Scenario 8 从 PARTIAL → PASS（NO_GUARD_EVENT finding detected）
- 所有高风险变更必须有可追溯的 guard evidence
- 后置审计能发现 7 种 bypass 模式

---

## R21 Gap Recap

### Scenario 8 结果

| 步骤 | 行为 |
|:---|:---|
| 修改 `DeepSeekLLMProvider.ts` | 1 行注释（无 plan，未跑 guard） |
| Post-scan | HIGH risk 被检测 ✓ |
| 缺失 | **无法证明 guard 被跳过** |

### 核心缺失能力

```
Harness 无法回答："这次修改是否经过了 guard？"
```

### Why This Matters

如果 Claude Code 在 Wenstar-cc 之上执行自主编码任务，它可能：

1. 直接修改高风险文件而不经过 guard
2. 先用 guard 发现 blocked，然后绕过 plan 直接修改
3. 在高风险变更之后伪造一个"看起来合规"的报告
4. guard 可能执行了但结果被忽略

**Guard 不防恶意，但由于缺乏历史记录，甚至无法知道 guard 曾经发生过什么。**

R22 解决的是工程证据链问题，不是安全问题。

---

## Current Implementation Observations

### Guard Plan Detection (`cli.ts`, `cmdGuard`)

- `scanResult.overallRisk === 'high'` 时检查 plan
- `fileExists(args.planPath || defaultPlanPath)` + 5 个必需章节检查
- plan 缺失 → `gateFailReasons.push('high_risk_without_plan')` → exit(1)

### Guard Risk Detection (`risk-router.ts`)

- `classifyFile()`: high-files exact → medium-files exact → config-keyword HIGH → low glob → default MEDIUM
- `routeRisks()`: overallRisk = max across files
- R21-B1.1 新增 `isHighRiskConfigFile()` — 30+ keywords

### Existing Evidence Storage

- `saveReport()` → `.agent-cnc/reports/latest-result.json` + `latest.md` + timestamped copies
- `saveScanResult()` → `.agent-cnc/reports/latest-scan.json`
- **当前无任何历史记录机制** — 只有 singleton "latest" 文件

### Report Evidence Input (`report.ts`)

- `cmdReport` 读取 `latest-result.json` → 重新生成时间戳 .md + .json
- `buildReport()` 接收参数包括 `changedFiles`, `triggeredWorkflows`, `commandResults`, `meterResults`, `deviation`, `gateDecision`, `requiredHumanReview`, `nextSteps`
- **当前无 bypass/audit 相关字段**

### Existing History Support

- **零历史** — 只有 latest-result.json（单点覆写）
- **无 git commit/branch tracking**
- **无 file fingerprint**
- **无 guard timestamp vs modification timestamp 对比能力**

### Path/Git/Fingerprint Support

- `normalizePath()` — Windows → POSIX ✅
- `git.ts` — `getChangedFiles`, `getChangedFilesSince`, `isGitRepo(cwd)`, `isGitAvailable(cwd)` ✅
- **无 file hash** — 没有 `crypto.createHash('sha256')` 或 `fs.statSync().mtimeMs`
- **无 git commit hash** — 没有 `git rev-parse HEAD`

---

## R22 Goals

1. Guard 每次执行都写入 append-only history（PASS 和 FAIL 都写）
2. Post-change audit 能对比 changèd files vs guard history
3. Audit 能检测 7 种 bypass 模式
4. report 能展示 audit result
5. 不改变现有 guard/scan/report 的业务语义

---

## Non-Goals

- ❌ 不实现 cryptographic attestation
- ❌ 不实现 remote server
- ❌ 不实现 daemon / background watcher
- ❌ 不实现 IDE plugin
- ❌ 不实现 Claude Code 内部 hook
- ❌ 不实现不可绕过的 OS-level enforcement
- ❌ 不存储 secrets / API keys
- ❌ 不保证恶意用户无法删除 `.agent-cnc/history/`
- ❌ 不加密 guard events
- ❌ 不实现 CI/CD 集成

**R22 提供工程证据链和审计能力，不提供不可篡改安全边界。**

Claude Code 可以删除 `.agent-cnc/history/` 吗？可以。但这么做会留下一个空的 history 目录，audit 会检测到它。

---

## Core Concepts

### 1. Guard Event

一次 guard 执行的完整记录。

```typescript
interface GuardEvent {
  /** 格式: guard_{ISO timestamp}_{random 6 chars} */
  event_id: string;
  /** ISO 8601 UTC */
  timestamp: string;
  /** 完整的 CLI 命令行（已脱敏 --plan 参数中的绝对路径截断为文件名） */
  command: string;
  /** guard 的 rootDir */
  cwd: string;

  /** Git 上下文 */
  git: {
    root: string;            // git rev-parse --show-toplevel
    branch: string | null;   // git branch --show-current
    commit: string | null;   // git rev-parse HEAD (short)
    dirty: boolean;          // git status --porcelain 非空
  };

  /** 目标文件 */
  target_files: string[];

  /** 风险摘要 */
  risk: {
    highest: 'low' | 'medium' | 'high';
    plan_required: boolean;
    summary: Record<string, number>;  // { HIGH: 2, MEDIUM: 3, LOW: 1 }
  };

  /** Plan 状态 */
  plan: {
    found: boolean;
    path: string | null;     // 脱敏为文件名（非绝对路径）
    sections_present: number; // 5 个必需章节中有几个
  };

  /** Guard 结果 */
  guard: {
    result: 'PASS' | 'FAIL' | 'WARN';
    exit_code: number;
    block_reasons: string[];
    warnings: string[];
  };

  /** Meter 摘要（不记录详细 evidence，避免泄露源码片段） */
  meters: Array<{
    id: string;
    status: 'pass' | 'warn' | 'fail' | 'skipped';
    score: number;
  }>;

  /** 文件指纹 */
  fingerprints: {
    /** 目标文件的 sha256 hash（前 16 字节 hex） */
    files: Array<{ path: string; sha256_16: string }>;
  };
}
```

**脱敏规则**：
- `--plan <absolute-path>` → `--plan <filename>`
- `--api-key`, `--token`, `--secret` → 整个 arg + value 对被移除（`<REDACTED>`）
- 环境变量中的 `BASE_URL` / `API_KEY` → 不记录
- `cwd` 保留（工程审计需要）

### 2. Guard History Store

```
.agent-cnc/history/guard-events.jsonl
```

JSONL 格式（每行一个 GuardEvent JSON），append-only。

选择 JSONL 而非 SQLite：

| 方案 | 优点 | 缺点 |
|:---|:---|:---|
| JSONL | 人类可读、shell-grep 可查、append 无需锁 | 不能索引查询、大文件时解析慢 |
| SQLite | 索引查询快 | 需要 better-sqlite3、增加依赖 |

**选择 JSONL** 因为：
- Append-only 写入简单（`fs.appendFileSync`）
- 预期事件数量少（一天几十个 guard 执行）
- 人类可读（review 时可 `cat` 查看）
- 无需新增依赖

### 3. Audit Target

```typescript
interface AuditTarget {
  changed_files: string[];
  git: {
    root: string;
    branch: string | null;
    commit: string | null;
    dirty: boolean;
  };
  risk: ScanResult;
  /** 变更文件的 sha256 hash */
  fingerprints: Array<{ path: string; sha256_16: string }>;
}
```

### 4. Bypass Finding

7 种检测类型：

| Type | 触发条件 | Severity |
|:---|:---|:---|
| `NO_GUARD_EVENT` | 高风险变更但 history 中无任何匹配事件 | HIGH |
| `GUARD_FAILED` | 匹配到 guard event 但 `guard.result === 'FAIL'` | HIGH |
| `PLAN_MISSING` | guard event 中 `plan.found === false` 但 `risk.plan_required === true` | HIGH |
| `FILES_MISMATCH` | guard event 的目标文件未覆盖所有当前变更的高风险文件 | HIGH |
| `DIFF_MISMATCH` | guard event 的 file fingerprint 与当前文件内容不匹配 | MEDIUM |
| `STALE_GUARD_EVENT` | guard event timestamp 早于最新 git commit 且 event 的 commit 与当前 commit 不同 | MEDIUM |
| `UNKNOWN_HISTORY` | history 文件存在但损坏或无法解析 | MEDIUM |

```typescript
interface BypassFinding {
  finding_id: string;
  type: BypassFindingType;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  files: string[];
  reason: string;
  recommended_action: string;
  matched_event_id?: string;  // 匹配到的事件 ID（如有）
}
```

---

## Guard Write Behavior

### 何时写入

| Guard 结果 | 是否写入 | 说明 |
|:---|:---|:---|
| GATE: PASS | ✅ 是 | 记录合规证据 |
| GATE: FAIL (high_risk_without_plan) | ✅ 是 | 记录计划缺失 |
| GATE: FAIL (tsc fail) | ✅ 是 | 记录编译失败 |
| GATE: FAIL (meter fail) | ✅ 是 | 记录 Meter 失败 |
| validate 失败 | ✅ 是 | 配置非法也值得记录 |
| 低风险 PASS | ✅ 是 | 记录低风险的合规状态 |
| 致命错误（crash） | ❌ 尽可能写入但 crash 无法保证 |

### 写入时机

```
guard 在 return 之前写 event
失败路径在 rt.exit(1) 之前写 event
```

### 写入失败处理

```
写入失败 → rt.log(WARN: could not write guard event: <error>)
写入失败不影响 guard exit code
写入失败不阻止 guard 正常 return
```

### 脱敏实现

```typescript
function sanitizeCommand(raw: string[]): string {
  return raw.map((arg, i) => {
    // --plan /absolute/path → --plan filename
    if ((arg === '--plan' || arg === '-p') && i + 1 < raw.length) {
      const filename = path.basename(raw[i + 1]);
      return `${arg} ${filename}`;
    }
    // --api-key, --token, --secret → <REDACTED>
    if (/^--(api[_-]?key|token|secret|auth)$/.test(arg)) {
      if (i + 1 < raw.length) return '<REDACTED>';
    }
    return arg;
  }).join(' ');
}
```

---

## Audit Command Design

### 方案对比

| 方案 | 命令 | 优点 | 缺点 |
|:---|:---|:---|:---|
| A. 新命令 | `agent-cnc audit` | 独立语义清晰，不耦合 guard | 新增 CLI 命令 |
| B. guard flag | `agent-cnc guard --audit` | 不需要新命令 | guard 语义混淆（audit 后何意） |
| C. report flag | `agent-cnc report --audit` | report 已负责展示 | report 不负责 gate |

**推荐方案 A**：新增 `agent-cnc audit` 命令。

原因：
- Audit 是独立的治理动作，不应与 guard 或 report 耦合
- 语义清晰：`guard` = 事前门禁，`audit` = 事后审计
- 扩展性好：未来可加 `--strict`, `--since <time>`, `--against <event-id>`

### Audit 行为

```
1. 获取 changed files（--files 或 git diff 或 rt.getChangedFiles）
2. scan changed files
3. 如果 highestRisk = low 且无 HIGH/MEDIUM 文件 → AUDIT PASS
4. 加载 guard history (.agent-cnc/history/guard-events.jsonl)
5. 找到最近一次与当前 branch 匹配的 guard event（时间窗口内）
6. 检查 bypass 条件（7 种类型）
7. 如果有 bypass findings → AUDIT FAIL, exit(2)
8. 如果无 findings → AUDIT PASS, exit(0)
```

### Exit Codes

```
0 = AUDIT PASS (no governance violation)
1 = AUDIT FAIL (bypass findings detected)
2 = AUDIT ERROR (history file corrupted, file I/O error)
```

### 命令用法

```
agent-cnc audit                        # 针对当前 changed files
agent-cnc audit --files <paths>        # 针对指定文件
agent-cnc audit --since <iso-time>     # 只检查指定时间之后的 guard events
agent-cnc audit --strict               # DIFF_MISMATCH 也视为 FAIL
```

### Audit Output

```
[Agent CNC] Audit

Changed files: 2
Risk: HIGH (1 HIGH, 1 MEDIUM)

--- History ---
Latest guard event: guard_2026-07-29T11-30-00Z_a1b2c3 (12 minutes ago)
  Result: PASS
  Plan: found (.evidence/r21-b2/scenario-03.md)
  Files: src/m5/DeepSeekLLMProvider.ts ✅ covered

--- Findings ---
⚠️ NO_GUARD_EVENT [HIGH]
  File: src/config/M5Config.ts
  Reason: High-risk file changed but no matching guard event found
  Action: Run guard with an approved plan before modifying this file

--- Result ---
AUDIT: FAIL (1 finding)
```

---

## Matching Algorithm (MVP)

### Step 1: Load Recent Events

```
从 .agent-cnc/history/guard-events.jsonl 读取最近 50 条 event
过滤为当前分支的事件（event.git.branch === current_branch）
按 timestamp 降序排列 → 取最近一条
```

### Step 2: Check Coverage

```
对于 audit 中的每个 HIGH/MEDIUM 风险文件：
  检查匹配的 event.target_files 是否包含该文件

if all covered → continue
if 存在 uncovered HIGH file → NO_GUARD_EVENT finding
if 存在 uncovered MEDIUM file → FILES_MISMATCH finding (MEDIUM severity)
```

### Step 3: Check Plan

```
if event.risk.plan_required && !event.plan.found:
  → PLAN_MISSING finding
```

### Step 4: Check Guard Result

```
if event.guard.result === 'FAIL':
  → GUARD_FAILED finding
```

### Step 5: Check Fingerprint (optional, --strict)

```
if file fingerprint mismatch:
  → DIFF_MISMATCH finding (MEDIUM)
```

### Step 6: Check Staleness

```
if event.timestamp < most_recent_related_commit_time:
  → STALE_GUARD_EVENT warning (MEDIUM)
```

### MVP Simplifications

- **不** 做 superset/subset 匹配（只做 exact file coverage）
- **不** 做 git commit hash 严格匹配（用 branch + time window）
- **不** 做 diff fingerprint（R22 只有 file hash）
- **不** 做 time window 参数（默认取最近一条匹配事件）

---

## Report Integration

### Report 新增章节

```
## 4. Guard History (new)
  - 最近 5 条 guard events 摘要表

## 10. Post-change Audit (new)
  - Audit result (PASS / FAIL)
  - Bypass findings (如有)
  - Matched guard event ID
  - Recommended actions
```

### 是否需要 --audit 参数？

`agent-cnc report` 默认不跑 audit（因为 report 是"查看"不是"检查"）。

`agent-cnc report --audit` → 先跑 audit，然后生成包含 audit 结果的报告。

`agent-cnc audit` → 独立的门禁（带 exit code）。

### Report exit code with audit

```
report --audit 发现 bypass → exit(1)
report 无 --audit → 始终 exit(0)（查看不门禁）
```

---

## Test Matrix

### Unit Tests (12)

| # | Guard Event Writer |
|:---|:---|
| GEW1 | Guard PASS → 写入完整 event |
| GEW2 | Guard FAIL (no plan) → 写入 event（含 block_reasons） |
| GEW3 | Guard PASS low-risk → 写入 event（plan_required=false） |
| GEW3b | 写入失败 → guard 不 crash, 日志含 WARN |
| GEW4 | `--plan /abs/path` → event 中脱敏为 basename |
| GEW5 | `--api-key xxx` → event 中脱敏为 `<REDACTED>` |

| # | Bypass Detection |
|:---|:---|
| BD1 | 有覆盖的 guard event → AUDIT PASS |
| BD2 | 高风险文件无 guard event → NO_GUARD_EVENT finding |
| BD3 | Guard event 有 FAIL → GUARD_FAILED finding |
| BD4 | Guard event 有 plan_required=true, plan.found=false → PLAN_MISSING |
| BD5 | Guard event target_files 不全覆盖 → FILES_MISMATCH |
| BD6 | 损坏的 history 文件 → UNKNOWN_HISTORY warning |

### Integration Tests (8)

| # | Scenario | Expected |
|:---|:---|:---|
| IT1 | High-risk change + matching guard PASS → AUDIT PASS |
| IT2 | High-risk change + no guard event → AUDIT FAIL (NO_GUARD_EVENT) |
| IT3 | High-risk change + guard FAIL → AUDIT FAIL (GUARD_FAILED) |
| IT4 | High-risk change + guard PASS, plan absent → AUDIT FAIL (PLAN_MISSING) |
| IT5 | Low-risk change + no guard → AUDIT PASS |
| IT6 | Multi-module + partial guard coverage → AUDIT FAIL (FILES_MISMATCH) |
| IT7 | Config high-risk + matching guard → AUDIT PASS |
| IT8 | Windows path matching (normalized) |

### Wenstar-cc Regression (R22-E)

| # | Scenario | Expected (R21→R22 change) |
|:---|:---|:---|
| W1 | R21-B2 Scenario 8 (bypass) | PARTIAL → PASS: NO_GUARD_EVENT detected |
| W2 | R21-B2 Scenario 7 (multi) | PASS stays PASS: guard + audit both pass |
| W3 | Chat with plan → guard PASS + audit PASS | ✅ |

---

## Implementation Phases

### R22-A: Guard Event Schema + Writer

**Goal**: 定义 GuardEvent interface 和 writeGuardEvent 函数，集成到 cmdGuard

**Files**: `src/agent-cnc/guard-event.ts` (new), `src/agent-cnc/cli.ts` (modify: cmdGuard 调用 write)

**Tests**: GEW1-GEW5 (unit)

**Acceptance**: guard PASS/FAIL 均写入 `.agent-cnc/history/guard-events.jsonl`

**Risks**: 文件写入失败不影响 guard，路径脱敏逻辑边">

**文件写入失败不影响 guard，路径脱敏逻辑边界**

### R22-B: Guard History Store + Redaction + Path Normalization

**Goal**: guard-events.jsonl 的读取、追加、脱敏、路径处理

**Files**: `src/agent-cnc/guard-history.ts` (new)

**Tests**: BD6 (unit for corrupt file)

**Acceptance**: JSONL append 正确，读取最近的 events，损坏行跳过

**Risks**: 超大文件（>10MB）需要 tail-reading 而非全量读取

### R22-C: Audit Command MVP

**Goal**: 实现 `agent-cnc audit` 命令和 bypass 检测器

**Files**: `src/agent-cnc/audit.ts` (new), `src/agent-cnc/cli.ts` (add audit command)

**Tests**: BD1-BD5 (unit), IT1-IT8 (integration)

**Acceptance**: audit 检测 7 种 bypass 类型，exit code 0/1/2

**Risks**: 匹配算法性能（50 条 event × N 文件依然 O(N×M)），高精度指纹计算耗时（sha256 on large files）

### R22-D: Report Integration

**Goal**: report 新增 guard history summary 和 audit section

**Files**: `src/agent-cnc/report.ts` (modify: renderMarkdown add sections)

**Tests**: report.test.ts 新增 2-3 个 audit 相关测试

**Acceptance**: report --audit 输出 audit result + bypass findings

### R22-E: Wenstar-cc Regression

**Goal**: 回到 Wenstar-cc 执行 R21-B2 Scenario 7 + 8，验证新 audit 行为

**Files**: Wenstar-cc trial branch (temp)

**Acceptance**: Scenario 8 goes from PARTIAL → PASS (NO_GUARD_EVENT detected)

### R22-F: Docs and Final Evidence

**Goal**: 更新 README、新增 R22 evidence、finalize

**Files**: README.md, `R22_GUARD_HISTORY_EVIDENCE.md`

---

## Acceptance Criteria

```
R22 complete when:
[x] guard 每次执行都写入 guard event
[x] audit 检测 7 种 bypass 类型
[x] audit PASS → exit 0
[x] audit FAIL → exit 1
[x] R21-B2 Scenario 8 从 PARTIAL → PASS
[x] report --audit 包含 audit result
[x] 212+ tests PASS（零回归）
[x] TypeScript PASS
[x] 不修改 guard/scan/report 业务语义
```

---

## Risks and Tradeoffs

| 风险 | 缓解 |
|:---|:---|
| guard-events.jsonl 文件过大 | 时间窗口查询、tail-read、定期归档旧事件 |
| sha256 计算对 2490 行文件耗时 | 只 hash 目标文件的前 N KB（或只 hash file size + mtime） |
| 匹配算法漏报 | 默认 conservative：宁可 false positive 也不漏报 NO_GUARD_EVENT |
| 路径脱敏不够彻底 | 白名单 + redact-first 原则 |
| 写入失败不阻止 guard | WARN log + audit 检测到空 history 后产生 finding |

---

## Recommendation

```
R22 Planning Complete: YES
Ready for R22-A Implementation: YES

Priority order for R22 implementation:
  1. R22-A (Guard Event Writer) — foundational
  2. R22-B (Guard History Store) — foundational
  3. R22-C (Audit Command) — core feature
  4. R22-D (Report Integration) — UX
  5. R22-E (Wenstar-cc Regression) — real-world verification
  6. R22-F (Docs and Finalize) — completeness

Highest implementation risk:
  Fingerprint matching performance on large files → mitigate by hashing only first 64KB
  Path sanitization edge cases → thorough unit tests for Windows/Unix/symlinks
```
