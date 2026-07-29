# R21-B1.1 Config Risk Map Calibration

## Background

R21-B1 Wenstar-cc Discovery Scan 发现了一个 config 风险漏报问题：Agent CNC Harness 将 `src/config/**` 统一归类为 LOW，导致 `ConfigService.ts` 和 `M5Config.ts` 等关键配置中心被漏报。

## R21-B1 Gap

| 问题 | 详情 |
|:---|:---|
| 漏报文件 | `src/config/ConfigService.ts`, `src/config/M5Config.ts` |
| 根因 | `risk-map.yaml` 中 `src/config/**` 被列为 `low_risk.path_patterns` |
| 影响 | 配置中心变更可通过 guard 而不触发 plan 要求 |

## Root Cause

`classifyFile()` 在 `risk-router.ts` 中的判定顺序为：

```
1. high_risk.files 精确匹配 → HIGH
2. medium_risk.files 精确匹配 → MEDIUM
3. low_risk.path_patterns glob 匹配 → LOW
4. 默认 → MEDIUM
```

`src/config/**` glob 在第 3 步匹配了所有 config 文件，将它们从安全的默认 MEDIUM 降为 LOW。这在 Wenstar-cc 中是不安全的，因为部分 config 文件控制 LLM provider、model routing、API endpoint、prompt behavior 等关键行为。

## Rule Change Summary

### 1. risk-map.yaml

- **移除**: `src/config/**` from `low_risk.path_patterns`
- **新增**: 显式 HIGH 条目 — `src/config/M5Config.ts` + `src/config/ConfigService.ts`

### 2. risk-router.ts

- **新增**: `isHighRiskConfigFile()` — 对 `config/` 目录下的文件，检查文件名中的治理敏感关键词（llm, model, provider, auth, token, sqlite, storage, prompt, policy, agent, tool, safety 等 30+ 关键词）
- **集成**: 在 `classifyFile()` 的步骤 2 (medium exact) 和步骤 3 (low glob) 之间插入 config 关键词检查

### Before / After

| 文件 | Before | After | 判定来源 |
|:---|:---|:---|:---|
| `src/config/M5Config.ts` | LOW | **HIGH** | 显式 high_risk 条目 |
| `src/config/ConfigService.ts` | LOW | **HIGH** | 显式 high_risk 条目 |
| `src/config/llm-config.ts` | LOW | **HIGH** | 关键词 "llm" |
| `src/config/provider-config.ts` | LOW | **HIGH** | 关键词 "provider" |
| `src/config/auth-config.ts` | LOW | **HIGH** | 关键词 "auth" |
| `src/config/storage-config.ts` | LOW | **HIGH** | 关键词 "storage" |
| `src/config/safety-config.ts` | LOW | **HIGH** | 关键词 "safety" |
| `src/config/app-config.ts` | LOW | **MEDIUM** | 默认（无关键词，无显式条目） |
| `src/config/theme-config.ts` | LOW | **MEDIUM** | 默认 |
| `src/webui/chat.ts` | HIGH | HIGH | ✅ 不退变 |

### Keywords list

```
llm, model, provider, deepseek, openai, completion,
api, token, secret, auth, credential, endpoint,
database, db, sqlite, storage,
memory, context, pfc, prefrontal,
prompt, policy, rule, system, instruction,
agent, tool, executor, runner,
safety, guard, permission
```

Keyword matching is case-insensitive and applies to the filename portion after `config/`. E.g. `src/config/ModelProvider.ts` → matches "model" + "provider".

## Test Coverage

| # | Test | Expected | Result |
|:---|:---|:---|:---|
| CK1 | `src/config/model-provider.ts` | HIGH (model keyword) | ✅ |
| CK2 | `src/config/ConfigService.ts` | MEDIUM (no keyword, needs explicit list) | ✅ |
| CK3 | `src/config/llm-config.ts` | HIGH (llm keyword) | ✅ |
| CK4 | `src/config/auth-config.ts` | HIGH (auth keyword) | ✅ |
| CK5 | `src/config/storage-config.ts` | HIGH (storage keyword) | ✅ |
| CK6 | `src/config/provider-config.ts` | HIGH (provider keyword) | ✅ |
| CK7 | `src/config/safety-config.ts` | HIGH (safety keyword) | ✅ |
| CK8 | `src/config/theme-config.ts` | MEDIUM (no keywords, default) | ✅ |
| CK9 | `src/m5/config.ts` | MEDIUM (not in config/ dir) | ✅ |
| CK10 | `src/webui/chat.ts` | HIGH (no degradation) | ✅ |

Additional: 17 existing risk-router tests verified zero regression.

## Wenstar-cc Regression Scan

| File | Before | After | Plan Required | Reason |
|:---|:---|:---|:---|:---|
| ConfigService.ts | LOW | **HIGH** | YES | "全系统配置服务中心" |
| M5Config.ts | LOW | **HIGH** | YES | "LLM/M5 模块配置中心" |
| app-config.ts | LOW | **MEDIUM** | No | "未匹配任何风险规则" |
| chat.ts | HIGH | HIGH | YES | ✅ no regression |
| DeepSeekLLMProvider.ts | HIGH | HIGH | YES | ✅ no regression |
| SQLiteAdapter.ts | HIGH | HIGH | YES | ✅ no regression |

## Validation

```text
TypeScript: PASS
Tests: 212/212 PASS (14 files, +10 new config risk tests)
CLI doctor: PASS
CLI validate: PASS
Wenstar regression scan: PASS
Zero regressions on existing tests
```

## Remaining Limitations

- ConfigService.ts 通过显式 HIGH 列表覆盖，而非关键词匹配——如果新增类似的配置中心文件不会被自动识别
- 关键词匹配仅基于文件名，不分析文件内容
- `src/m5/config.ts` 不在 `config/` 目录下，不会被关键词规则捕获

## Restrictions Confirmed

- No Wenstar-cc business code modified
- No tag / GitHub Release created
- R22 not started
- main not modified directly (on `r21-wenstaros-validation`)

## Recommendation for R21-B2

Calibration patch confirmed effective. R21-B2 governance trial can proceed with corrected config risk classification. The two previously-missed HIGH config files are now correctly flagged.

For R22 consideration: Content-aware config analysis (not just filename keywords) and broader `src/m*/config*.ts` detection beyond the `config/` directory.
