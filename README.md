# Agent CNC Harness

离线确定性工程风险控制系统 —— WenStarOS 项目的修改门禁、红线提醒、验证执行和证据报告系统。

## 架构

```
.agent-cnc/          ← YAML 配置体系（28 文件）
  config.yaml
  harness.yaml
  risk-map.yaml
  redlines/          ← 7 个红线规则
  workflows/         ← 11 个工作流定义
  meters/            ← 9 个 Meter 配置
  golden/            ← 8 个 Golden Case

src/agent-cnc/       ← TypeScript 核心（16 源文件）
  cli.ts             ← CLI 入口 + 参数解析
  types.ts           ← 所有类型定义
  config.ts          ← YAML 配置加载
  utils.ts           ← glob / 路径 / 工具函数
  git.ts             ← git diff 封装
  risk-router.ts     ← 变更文件 → 风险路由
  workflow-router.ts ← 工作流路由
  command-runner.ts  ← 命令执行器
  validators.ts      ← 配置校验
  report.ts          ← Evidence 报告生成
  meters/            ← 9 个 Meter 实现
  __tests__/         ← 9 文件 159 测试
```

## 命令

| 命令 | 说明 |
|:---|:---|
| `npm run doctor` | 环境自检 |
| `npm run validate` | 配置校验 |
| `npm run scan` | 变更扫描 |
| `npm run guard` | 门禁检查（全流程） |
| `npm run report` | 报告生成 |

## 测试矩阵

```
utils.test.ts ...................... 37 ✓
risk-router.test.ts ................ 17 ✓
validators.test.ts ................. 13 ✓
config.test.ts ..................... 13 ✓
config-risk.integration.test.ts .... 10 ✓
evidence.test.ts ................... 16 ✓
command-runner.test.ts ............. 14 ✓
cli.test.ts ........................ 28 ✓
cli-commands.test.ts ............... 11 ✓
────────────────────────────────────────
Total: 9 files, 159 tests PASS
```

## 快速开始

```bash
npm install
npm run doctor       # 环境自检
npm run test         # 运行全部测试
npm run typecheck    # TypeScript 编译检查
```
