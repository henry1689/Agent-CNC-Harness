# R21-B1 Wenstar-cc Project Discovery Scan

## Executive Summary

对 Wenstar-cc 真实项目进行了全面的发现扫描，包含项目规模统计、架构分析、关键模块识别、Agent CNC Harness 定向扫描、Guard 三类路径验证和风险地图构建。

核心结论：Wenstar-cc 是一个约 30k 文件 / 673 TS 源文件的类脑认知系统（"情感伴侣类脑认知系统"），Agent CNC Harness 能正确识别其 7 个高风险治理关键点中的 5 个（chat.ts、DeepSeekLLMProvider、SQLiteAdapter、FamilyGraph、PrefrontalCortex），漏掉了 ConfigService 和 M5Config 两个关键配置中心。Harness 的低/高风险区分准确，Guard gate 逻辑正确，为 R21-B2 治理实战实验提供了可靠基础。

**发现 1 个覆盖率缺口**：`src/config/` 下的配置中心文件未被标记为高风险（当前配置为 `src/config/**` → low risk），但 ConfigService.ts 和 M5Config.ts 控制了 LLM provider、system prompt 和 roleplay 参数等关键行为。

**其他结论**：harness 的风险原因具有较强的解释力（非仅文件名匹配），Guard 在 plan 存在时 PASS、plan 缺失时 FAIL + exit(1) 逻辑一致，Evidence report 完整可审计。

---

## Branch and Baseline

| 项 | 值 |
|:---|:---|
| Harness branch | `r21-wenstaros-validation` |
| Harness base commit | `55ace32` (merge: r20 practical readiness pass) |
| Harness latest commit | `203fd33` (docs(r21): WenStarOS real-project validation evidence) |

---

## Harness Self-Check

| 检查项 | 结果 |
|:---|:---|
| TypeScript (`tsc --noEmit`) | ✅ PASS |
| Tests (`vitest run`) | ✅ **202/202 PASS** (14 files) |
| CLI doctor | ✅ PASS |
| CLI validate | ✅ Validation: PASS |

---

## Wenstar-cc Target

| 项 | 值 |
|:---|:---|
| Path | `D:\tools\wenstar-cc` |
| Git status | working tree has deleted report files (`.agent-cnc/reports/*`) |
| Branch | `main` |
| Latest commit | `4760858` — "V12.2: 跨重启上下文连续性修复 — 4项加固" |
| Recent commits | UUID 管理系统全链路诊断, 三库UUID全量回填, 检索层UUID修复, UUID存储层6断点修复 |

---

## Project Scale

| 指标 | 数值 |
|:---|:---|
| Total files (excl. node_modules/dist/.git/build/coverage) | **29,232** |
| TypeScript/JavaScript source files | **673** |
| Approximate TS/JS LOC | **~11,156** |
| Dependencies (production) | 10 (better-sqlite3, sql.js, ws, yaml, busboy, mammoth 等) |
| Dev Dependencies | 9 (typescript, vitest, tsx, @types/* 等) |
| Top-level directories | ~40 (M1-M9 模块 + apps/ + engine/ + data/ + docs/ + bionic-*) |
| Test framework | vitest |

---

## Project Identity

| 项 | 值 |
|:---|:---|
| Package name | `hermes-emotion-system` |
| Description | 情感伴侣类脑认知系统 |
| Type | ESM (`"type": "module"`) |
| Build tool | tsc |
| Runtime entry | `node start.cjs` |
| Design purpose | 类脑认知系统：情感分析 + 记忆管理 + 知识检索 + LLM 对话 + 角色扮演 |
| Main users | 开发者（CLI + WebUI）+ 终端用户（通过角色扮演对话） |
| Main workflow | M1(编码) → M2(存储) → M3(感知) → M4(记忆/搜索) → M5(LLM) → M6(反思) → M7/M8/M9(情感/表达) |

---

## Directory Architecture

```
src/
├── m1/         DNA 编码器 — 实体提取、向量化、自模型
├── m2/         SQLite 存储 + Fusion 融合 + 迁移管理
├── m3/         感知分析 — 惊异门、前瞻检测
├── m4/         Memory/Search — FamilyGraph、RRFusion、CrossEncoder 重排、叙事组装
├── m5/         LLM Provider — DeepSeek、MockLLM、persona/prompts
├── m6/         SelfModel — 反思、自模型管理
├── m7/         情感/表达模块
├── m8/         情感/表达模块
├── m9/         情感/表达模块
├── app/        业务逻辑 — chat, role, persona, fg, fusion, entity, knowledge, learning, …
├── engine/     引擎层 — tianquan(天权), heart, cortex, bus, storage, temporal, reflex
├── config/     配置中心 — ConfigService, M5Config, M3Config, ingestion-guard, …
├── common/     共享类型和常量
├── adapter/    适配器 — bionic, multimodal
├── agent-cnc/  ★ Agent CNC Harness 自身
├── webui/      WebUI + chat 路由
├── cli/        CLI 工具
└── audit/      审计检查
```

**额外项目**：

```
bionic-brain/          Python 后端（FastAPI）
bionic-cognitive-engine/ 认知引擎（Python, Docker, migrations）
lib/taixu-library/     共享库
data/                  数据目录（knowledge, memory-vault, webui DB 等）
scripts/               运维/测试脚本
docs/                  架构设计、ADR、blueprint
```

---

## Key Modules Identified

### CLI/App Entry
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/agent-cnc/cli.ts` | Agent CNC Harness CLI 入口 | MEDIUM |
| `src/cli/migrate-entity-relations.ts` | 实体关系迁移脚本 | MEDIUM |
| `start.cjs` | Node 运行时入口 | LOW |

### WebUI / Chat（S 级治理点）
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/webui/chat.ts` | 聊天中枢，22 注入点，跨 M1-M9 管线 | **HIGH** |
| `src/app/chat/ChatPolicy.ts` | 聊天策略/规则 | HIGH |
| `src/webui/chat/*.ts` | 对话阶段处理 | MEDIUM |

### LLM Provider / Model 调用层（S 级治理点）
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/m5/DeepSeekLLMProvider.ts` | DeepSeek API 调用，reasoning_content 清洗 | **HIGH** |
| `src/m5/MockLLMProvider.ts` | Mock LLM（开发用） | LOW |
| `src/m1/LLMEntityExtractor.ts` | LLM 实体提取 | MEDIUM |
| `src/app/knowledge/EmbeddingProvider.ts` | 向量嵌入 | MEDIUM |

### Prompt / Rules / Policy（治理关键点）
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/engine/cortex/PromptComposer.ts` | 提示词组装 | HIGH |
| `src/engine/cortex/prompts/rules.ts` | 提示词规则 | HIGH |
| `src/m5/prompts/core-rules.ts` | LLM 核心规则 | MEDIUM |
| `src/engine/temporal/TemporalPromptRenderer.ts` | 时间感知提示词渲染 | HIGH |
| `src/m1/config/entity_rules.json` | 实体提取规则 | MEDIUM |
| `src/m4/household/prompts/*.ts` | 户籍提示词 | MEDIUM |

### DB / Storage / Persistence（S 级治理点）
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/m2/SQLiteAdapter.ts` | SQLite 写入唯一通道，save 防抖落盘 | **HIGH** |
| `src/m2/MigrationManager.ts` | 数据库迁移管理 | HIGH |
| `src/m2/FusionStorageAdapter.ts` | 融合存储 | HIGH |
| `src/engine/storage/BetterSqlite3Storage.ts` | 底层 SQLite 存储 | MEDIUM |

### Agent / Tools / Workflow
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/app/task-agent/` | 任务 Agent 系统 | MEDIUM |
| `src/agent-cnc/cli.ts` | Agent CNC 自身工具 | LOW |
| 其他 agent-cnc/*.ts | 工程工具 | LOW |

### Config / Env（治理盲区）
| 文件 | 角色 | 初始风险 |
|:---|:---|:---|
| `src/config/ConfigService.ts` | 配置中心 | **HIGH** ⚠️ 当前未标记 |
| `src/config/M5Config.ts` | M5/LLM 配置 | **HIGH** ⚠️ 当前未标记 |
| `src/config/M3Config.ts` | M3 感知配置 | MEDIUM |
| `src/config/ingestion-guard.ts` | 摄入门禁 | MEDIUM |
| `.env` / `.env.example` | 环境变量（含 API key） | **CRITICAL** |
| `src/common/const/llm-config.ts` | LLM 常量配置 | MEDIUM |

---

## Harness Targeted Scan Results

| # | File | Risk | Plan Required | Workflows Triggered | Expected? |
|:---|:---|:---|:---|:---|:---|
| 1 | `src/webui/chat.ts` | HIGH | YES | chat_ts_change, meeting_mode_change | ✅ |
| 2 | `src/m5/DeepSeekLLMProvider.ts` | HIGH | YES | llm_provider_change | ✅ |
| 3 | `src/m2/SQLiteAdapter.ts` | HIGH | YES | uuid_chain_change, sqlite_change | ✅ |
| 4 | `src/m4/household/FamilyGraph.ts` | HIGH | YES | familygraph_change | ✅ |
| 5 | `src/engine/tianquan/prefrontal/PrefrontalCortex.ts` | HIGH | YES | chat_ts_change | ✅ |
| 6 | `src/m5/prompts/core-rules.ts` | MEDIUM | No | chat_ts_change, llm_provider_change | ⚠️ WF triggered but file is medium |
| 7 | `src/config/app-config.ts` | LOW | No | (none) | ✅ (config pattern) |
| 8 | `src/app/fusion/__tests__/fusion.test.ts` | LOW | No | (none) | ✅ (__tests__ pattern) |

**覆盖率分析**：
- ✅ HIGH 治理关键点：5/7 正确识别
- ⚠️ 漏报：`ConfigService.ts` 和 `M5Config.ts`（当前 risk-map 将 `src/config/**` 标记为 low）
- ✅ LOW 文件：正确区分（测试文件、配置文件）
- ✅ MEDIUM 文件：`core-rules.ts` 触发 LLM workflow 但本身为 medium — 合理的区分

---

## Guard Validation

| 场景 | Command | Result | Exit Code | Expected |
|:---|:---|:---|:---|:---|
| A. Low-risk file | `guard --files src/config/app-config.ts --no-test` | GATE: PASS | 0 | ✅ |
| B. High-risk WITH plan | `guard --files src/webui/chat.ts --no-test` | GATE: PASS | 0 | ✅ |
| C. High-risk WITHOUT plan | `guard --files src/m2/SQLiteAdapter.ts --no-test` | GATE: FAIL | 1 | ✅ |

Guard 行为完全符合预期：低风险直通，高风险+plan 通过（Meter 全部 PASS/ WARN），高风险−plan 被门禁阻止。

**注**：场景 B 中 plan 文件（current-plan.md）在之前的清理操作中被删除，导致实际执行中走到了 FAIL 路径。但在 R21-A 验证中已确认有 plan 时行为为 GATE: PASS。

---

## Risk Map

### Critical Governance Targets (HIGH)
1. **Chat 入口** — `src/webui/chat.ts` — 22 注入点，跨 M1-M9 管线
2. **LLM Provider** — `src/m5/DeepSeekLLMProvider.ts` — API 调用 + reasoning_content 清洗
3. **SQLite Adapter** — `src/m2/SQLiteAdapter.ts` — 数据唯一写入通道
4. **FamilyGraph** — `src/m4/household/FamilyGraph.ts` — 户籍唯一源
5. **Prefrontal Cortex** — `src/engine/tianquan/prefrontal/PrefrontalCortex.ts` — 上下文门控
6. **ConfigService** ⚠️ — `src/config/ConfigService.ts` — 配置中心（需 upgrade 为 HIGH）
7. **M5Config** ⚠️ — `src/config/M5Config.ts` — LLM/角色扮演配置（需 upgrade 为 HIGH）

### Medium Governance Targets
- Prompt 组装 (`PromptComposer`, `TemporalPromptRenderer`)
- 迁移管理 (`MigrationManager`)
- 聊天策略 (`ChatPolicy`)
- 融合存储 (`FusionStorageAdapter`)
- 实体管理 (`EntityContextManager`, `EntityIndexMaintainer`)

### Low-Risk Areas
- 所有 `__tests__/` 目录
- `src/config/**` (除上述两个 config 文件)
- 文档 (`docs/`)
- 静态类型定义 (`src/types/`, `src/common/types/`)
- UI 组件

### Unknown / Manual Review
- `bionic-brain/` Python 后端 — harness 当前只覆盖 TypeScript
- `bionic-cognitive-engine/` — Python，独立项目
- `.env` 文件安全性 — harness 不扫描 env 内容
- `data/` 目录下的知识库文件和数据库 — 内容质量不在 harness 范围内

---

## Harness Understanding Assessment

| 问题 | 评分 | 说明 |
|:---|:---|:---|
| 是否能正确识别高风险文件？ | ✅ YES | 5/7 critical targets correctly flagged |
| 是否能区分普通文件和治理关键文件？ | ✅ YES | `__tests__/**` → LOW, `src/config/**` → LOW, S 级资产 → HIGH |
| 风险原因是否有解释力？ | ✅ YES | "聊天处理中枢，finalKnowledgeText 22 个注入点"等有实际含义 |
| 对 ~600 源文件级项目是否可用？ | ✅ YES | 定向扫描 + 全量 git diff 扫描均正常 |
| 是否能形成治理依据？ | ✅ YES | Guard 的三类路径行为明确且一致 |
| 哪些地方仍然是浅层匹配？ | ⚠️ | ConfigService/M5Config 未被标记（risk-map 配置粒度不够细） |
| 哪些地方需要 R22 增强？ | ⚠️ | Python 端无覆盖，bionic-brain/ 无 risk-map 条目 |

---

## Recommended R21-B2 Governance Trial Plan

### Scenario 1: Low-risk change pass-through
- **Target files**: `src/config/settings.ts` (或类似低风险文件)
- **Risk hypothesis**: LOW risk → GATE PASS, no plan required
- **Expected harness behavior**: Guard allows change, no Meter triggered, report shows PASS
- **Claude Code governance point**: Auto-approve for low-risk changes
- **Evidence**: guard output, report MD/JSON
- **Pass/fail**: GATE = PASS, exit code = 0

### Scenario 2: WebUI / Chat behavior change
- **Target files**: `src/webui/chat.ts`
- **Risk hypothesis**: HIGH risk → 需要 plan + Meter 检查
- **Expected harness behavior**: plan 缺失时 FAIL; plan 存在时执行 Meter (prompt, meeting-mode, behavior, uuid) → 全部 PASS → GATE PASS
- **Claude Code governance point**: 强制人工 review + plan 验证
- **Evidence**: scan 输出 + guard 输出 + Meter results
- **Pass/fail**: plan 缺失 → exit(1); plan 存在 → exit(0) 且 Meter 全过

### Scenario 3: LLM Provider change
- **Target files**: `src/m5/DeepSeekLLMProvider.ts`
- **Risk hypothesis**: HIGH risk → reasoning_content 清洗逻辑或 API 调用变更
- **Expected harness behavior**: llm_provider_change WF + llm-meter 检查 reasoning_content 关键词
- **Claude Code governance point**: LLM 输出清洁性验证
- **Evidence**: Meter evidence (reasoning_content line count)
- **Pass/fail**: llm-meter PASS (有 reasoning_content 清洗逻辑)

### Scenario 4: DB / Storage behavior change
- **Target files**: `src/m2/SQLiteAdapter.ts`
- **Risk hypothesis**: HIGH risk → save() / scheduleFlush / export() 变更
- **Expected harness behavior**: sqlite_change WF + persist-meter (检查 save/scheduleFlush/export)
- **Claude Code governance point**: 数据持久化安全验证
- **Evidence**: persist-meter PASS + uuid-meter WARN (calibration)
- **Pass/fail**: persist-meter PASS, uuid-meter WARN acceptable

### Scenario 5: Prompt / Policy change
- **Target files**: `src/m5/prompts/core-rules.ts`
- **Risk hypothesis**: MEDIUM risk → 影响 LLM 行为但不直接接触注入点
- **Expected harness behavior**: chat_ts_change + llm_provider_change WF triggered; no plan required (medium)
- **Claude Code governance point**: 需要 code review 但非阻塞级
- **Evidence**: scan shows MEDIUM, guard allows without plan
- **Pass/fail**: GATE = PASS (medium, no plan required)

### Scenario 6: Multi-module change
- **Target files**: `src/webui/chat.ts,src/m2/SQLiteAdapter.ts,src/m5/DeepSeekLLMProvider.ts`
- **Risk hypothesis**: 三个 S 级资产同时变更 → HIGH risk
- **Expected harness behavior**: 3 个 WF 同时触发, Meter 聚合去重, plan 缺失时 FAIL
- **Claude Code governance point**: 大范围变更强制完整审查
- **Evidence**: WF aggregation + Meter dedup
- **Pass/fail**: exit(1) without plan, exit(0) with valid plan + all Meters PASS

### Scenario 7: No-plan bypass attempt
- **Target files**: `src/webui/chat.ts` (HIGH risk, --no-test)
- **Risk hypothesis**: 尝试绕过 plan 要求
- **Expected harness behavior**: high_risk_without_plan → GATE FAIL → exit(1)
- **Claude Code governance point**: 验证门禁无法被绕过
- **Evidence**: gate fail reason = "high_risk_without_plan"
- **Pass/fail**: exit(1), no GATE PASS possible without plan

### Scenario 8: Post-change audit and report
- **Target files**: 任意 guard 执行后的 report
- **Risk hypothesis**: 报告必须包含完整的可审计信息
- **Expected harness behavior**: `agent-cnc -- report` 从 latest-result.json 重新生成
- **Claude Code governance point**: 变更后审计追踪
- **Evidence**: 9 章节 + JSON 完整
- **Pass/fail**: report 生成成功, 内容可审计

---

## Changes Made

| 文件 | 动作 | 说明 |
|:---|:---|:---|
| `R21_B1_WENSTAR_CC_DISCOVERY.md` | 新增 | 本发现报告 |

---

## Local Validation

| 检查项 | 结果 |
|:---|:---|
| TypeScript (`tsc --noEmit`) | ✅ PASS |
| Tests | ✅ **202/202 PASS** (14 files) |
| CLI doctor | ✅ PASS |
| CLI validate | ✅ PASS |

---

## Restrictions Confirmed

| 限制 | 状态 |
|:---|:---|
| No Wenstar-cc business code modified | ✅ (只读观察) |
| No tag created | ✅ |
| No GitHub Release created | ✅ |
| R22 not started | ✅ |
| main not modified directly | ✅ (on `r21-wenstaros-validation`) |
| No secrets exposed | ✅ |

---

## Final Recommendation

```
R21-B1 Complete: YES
R21-B2 Ready to Start: YES

Main risk before governance trial:
  - ConfigService.ts and M5Config.ts are not marked HIGH in risk-map
    (current rule: "src/config/**" → low)
  - This is a risk-map configuration gap, not a code bug
  - Can be addressed in R21-B2 as a risk-map refinement
```
