# R21 WenStarOS 实项目验证证据

## 验证环境

| 项 | 值 |
|:---|:---|
| WenStarOS path | `D:\tools\wenstar-cc` |
| Harness branch | `r21-wenstaros-validation` |
| Base commit | `55ace32` (merge: r20 practical readiness pass) |
| Node.js | v22.15.0 |
| OS | Windows 11 |
| 日期 | 2026-07-29 |

---

## 任务 1: doctor

```
Command: npm run agent-cnc -- doctor
Result: PASS
Key output:
  Config: OK
  Git: OK
  TypeScript: OK
  Vitest: OK
  tsx: OK
  CLI Entry: OK
  harness.yaml: OK
  risk-map.yaml: OK
  Result: PASS
```

---

## 任务 2: validate

```
Command: npm run agent-cnc -- validate
Result: PASS
Key output:
  Validation: PASS
  No missing files, invalid YAML, or missing fields
```

---

## 任务 3: scan

### 3a — chat.ts (S 级资产)
```
Command: npm run agent-cnc -- scan --files src/webui/chat.ts --offline
Result: PASS
Overall Risk: HIGH
Require Plan: YES
Triggered Workflows: chat_ts_change, meeting_mode_change
Files:
  🔴 [HIGH] src/webui/chat.ts — 聊天处理中枢，finalKnowledgeText 22 个注入点
```

### 3b — DeepSeekLLMProvider.ts (S 级资产)
```
Command: npm run agent-cnc -- scan --files src/m5/DeepSeekLLMProvider.ts --offline
Result: PASS
Overall Risk: HIGH
Require Plan: YES
Triggered Workflows: llm_provider_change
Meters: llm-meter, prompt-meter
```

### 3c — SQLiteAdapter.ts (S 级资产)
```
Command: npm run agent-cnc -- scan --files src/m2/SQLiteAdapter.ts --offline
Result: PASS
Overall Risk: HIGH
Require Plan: YES
Triggered Workflows: uuid_chain_change, sqlite_change
Meters: uuid-meter, persist-meter
```

### 3d — core-rules.ts (普通文件)
```
Command: npm run agent-cnc -- scan --files src/m5/prompts/core-rules.ts --offline
Result: PASS
Overall Risk: MEDIUM
Require Plan: No
Note: 虽然触发 chat_ts_change + llm_provider_change WF，但文件本身是 medium risk
```

### 3e — git 自动检测
```
Command: npm run agent-cnc -- scan
Result: PASS
Changed files: 57
Overall Risk: HIGH
Key: 正确从 git 检测变更，分类 high/medium/low
```

---

## 任务 4: guard

### 4a — safe file (cli.ts, medium risk)
```
Command: npm run agent-cnc -- guard --files src/agent-cnc/cli.ts --no-test
Result: GATE: PASS
tsc: PASSED (10334ms)
```

### 4b — high-risk file with plan
```
Command: npm run agent-cnc -- guard --files src/webui/chat.ts --no-test
Result: GATE: PASS
Plan found: .agent-cnc/reports/current-plan.md (all required sections present)
Meters: prompt-meter ✅, meeting-mode-meter ✅, behavior-meter ✅, uuid-meter ⚠️(warn)
```

### 4c — high-risk file (LLM provider) with existing plan
```
Command: npm run agent-cnc -- guard --files src/m5/DeepSeekLLMProvider.ts --no-test
Result: GATE: PASS
Plan: 复用 current-plan.md
Meters: llm-meter ✅, prompt-meter ✅
```

### 4d — high-risk file WITHOUT plan
```
Command: npm run agent-cnc -- guard --files src/m5/DeepSeekLLMProvider.ts --no-test
        (current-plan.md temporarily removed)
Result: GATE: FAIL, exit(1)
Reasons: ❌ high_risk_without_plan
tsc: still executed (evidence collection), PASSED
Meters: still executed, both ✅
```

---

## 任务 5: report

```
Command: npm run agent-cnc -- report
Result: PASS
Output: Report generated → evidence-report-*.md + latest.md
Content: 9 sections complete (Summary, Changed Files, Workflows, Commands,
         Meter Results, Deviation Vector, Gate Decision, Human Review, Next Steps)
```

---

## 任务 6: Evidence 报告质量

报告内容验证：
- [x] 9 个章节标题全部存在
- [x] Summary 含 project / time / mode / result / risk / gate
- [x] Changed Files 表格正确
- [x] Triggered Workflows 列出
- [x] Commands 含 exitCode / duration / PASS/FAIL
- [x] Meter Results 含 status / score / severity + details
- [x] Deviation Vector 12 字段全
- [x] Gate Decision 明确
- [x] Human Review 列出 actionable items
- [x] Next Steps 有内容

---

## 发现汇总

### 正常行为
- 5 个 CLI 命令在企业真实项目上全部稳定运行
- 风险路由正确识别 high/medium/low
- guard 正确执行 gate 逻辑：plan 缺失 → FAIL，plan 存在 → PASS（meter 全过时）
- Meter 对真实文件执行正确（prompt-meter 找到 finalKnowledgeText 等关键注入点）
- Evidence 报告完整可审计
- git 自动变更检测正确
- Windows 路径处理正确

### UUID Meter WARN（已预期）
- uuid-meter 对 chat.ts 返回 WARN（非 FAIL）— 这是 Calibration Patch 1 的设计行为
- 原因：历史 UUID 标注率低属数据质量问题，非结构性断链
- 判定：**验收通过，无需修复**

### UX 备注
- guard 在 fail 时仍执行 Meter（收集证据），然后 exit(1) — 正确行为
- scan 输出的 emoji 🔴🟡🟢 直观
- report 重新生成时间戳副本的用途需要文档说明

---

## 最终判定

```
R21 实项目验证状态: PASS
Agent CNC Harness 在 WenStarOS 真实项目上运行正常
5 个 CLI 命令全部可用
risk routing 正确
gate logic 正确
meter execution 正确
evidence report 完整
无阻塞性问题发现
```
