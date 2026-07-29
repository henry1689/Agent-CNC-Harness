# Agent CNC Harness

离线确定性工程风险控制系统 —— 修改门禁、红线提醒、验证执行和证据报告系统。

## 状态

> **v0.1.0-harness** — First Internal Stable Checkpoint  
> `R1-R19` complete | `R20` in progress  
> TypeScript: PASS | Tests: 202/202 | CLI smoke: PASS

## 快速开始

```bash
git clone https://github.com/henry1689/Agent-CNC-Harness.git
cd Agent-CNC-Harness
npm install
npm run doctor       # 环境自检
npm run test         # 运行全部测试 (202 tests)
npm run typecheck    # TypeScript 编译检查
```

## 命令

| 命令 | 说明 |
|:---|:---|
| `npm run doctor` | 环境自检 |
| `npm run validate` | 配置校验 |
| `npm run scan` | 变更扫描 |
| `npm run guard` | 门禁检查（全流程） |
| `npm run report` | 报告生成 |

### 常用示例

```bash
# 扫描指定文件的变更风险
npm run agent-cnc -- scan --files src/agent-cnc/cli.ts --offline

# 执行完整门禁检查（不运行 Vitest）
npm run agent-cnc -- guard --files src/webui/chat.ts --no-test

# 查看最近的 guard 报告
npm run agent-cnc -- report
```

## 测试矩阵

| 文件 | 测试数 | 覆盖层 |
|:---|:---:|:---|
| utils.test.ts | 37 | 纯函数工具 |
| risk-router.test.ts | 17 | 路由引擎 |
| validators.test.ts | 13 | 配置防线 |
| config.test.ts | 13 | YAML 加载 |
| config-risk.integration.test.ts | 10 | 全链路集成 |
| evidence.test.ts | 16 | Evidence 输出 |
| command-runner.test.ts | 14 | 命令执行 |
| cli.test.ts | 28 | CLI 参数解析 |
| git.test.ts | 6 | Git 环境检查 |
| cli-commands/validate.test.ts | 6 | `cmdValidate` |
| cli-commands/scan.test.ts | 15 | `cmdScan` |
| cli-commands/guard.test.ts | 17 | `cmdGuard` |
| cli-commands/report.test.ts | 5 | `cmdReport` |
| cli-commands/doctor.test.ts | 5 | `cmdDoctor` |
| **合计 (14 files)** | **202** | |

## 架构

```
.agent-cnc/              ← YAML 配置体系（29 文件）
  config.yaml            ← Harness 全局配置
  harness.yaml           ← 工作流触发 + Gate 规则
  risk-map.yaml          ← 风险等级映射
  redlines/              ← 7 个红线规则
  workflows/             ← 11 个工作流定义
  meters/                ← 9 个 Meter 配置
  golden/                ← 8 个 Golden Case
  reports/               ← 报告输出目录

src/agent-cnc/           ← TypeScript 核心
  cli.ts                 ← CLI 入口 + 参数解析 + 5 个子命令
  types.ts               ← 所有类型定义
  config.ts              ← YAML 配置加载
  utils.ts               ← glob / 路径 / 工具函数
  git.ts                 ← git diff 封装 (cwd-aware)
  risk-router.ts         ← 变更文件 → 风险路由
  workflow-router.ts     ← 工作流路由
  command-runner.ts      ← 命令执行器
  validators.ts          ← 配置校验
  report.ts              ← Evidence 报告生成
  meters/                ← 9 个 Meter 实现
  __tests__/             ← 14 个测试文件 (202 tests)
```

## 相关文档

- [VALIDATION_CHECKLIST.md](VALIDATION_CHECKLIST.md) — 实项目验证步骤清单
- [RELEASE_NOTES_v0.1.0.md](RELEASE_NOTES_v0.1.0.md) — v0.1.0 发布说明

## CI

本仓库包含 GitHub Actions CI 工作流，在 push 和 PR 时自动运行 TypeScript 编译检查和全量测试。

## 产品愿景

参见 [Agent CNC Harness 产品愿景与成长档案](docs/agent-cnc/INDEX.md) — 命名来源、CNC 工程隐喻、核心理念、能力地图、行业差异化、有生命治理系统、证据驱动进化方法论、口号与路线图。

## 许可

Internal — WenStarOS 项目工程风险控制工具。
