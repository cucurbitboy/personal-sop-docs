---
firstRecorded: 2026-11-23
---

# Claude 技能实践

1.  /Users/qinchuan/Documents/person/other/ai-native-zhenGrowSysytem项目中使用gstack(https://github.com/garrytan/gstack.git)
该仓库使用了bun，安装在用户目录下，和node.js一样是javascript运行时环境，比node快4倍。
export PATH="$HOME/.bun/bin:$PATH" && cd ~/.claude/skills/gstack && ./setup

根据文档，gstack 的核心是围绕以下流程展开的：
**Think → Plan → Build → Review → Test → Ship → Reflect
**其技能大致可以分为以下几类（对应上述流程）：
Think (思考):
/office-hours: 产品构思和方向确认，提出质疑和替代方案，生成设计文档。
Plan (计划):
/plan-ceo-review: CEO 视角审视，调整范围（扩张/收缩）。
/plan-eng-review: 工程经理视角，锁定架构、数据流、测试矩阵。
/plan-design-review: 设计师视角，评估 UI/UX 设计维度。
/plan-devex-review: 开发体验视角，审视开发者体验。
/autoplan: 自动运行 CEO -> 设计 -> 工程 -> 开发体验评审。
Build (构建): (此阶段主要由开发者和 AI 互动完成，gstack 提供辅助)
Review (审查):
/review: Staff Engineer 视角，查找潜在生产 Bug，自动修复。
/cso: 首席安全官视角，进行安全审计（OWASP/STRIDE）。
/codex: 第二意见，使用 OpenAI Codex 进行独立代码审查。
Test (测试):
/qa: QA 负责人视角，真实浏览器测试，发现并修复 Bug，生成回归测试。
/qa-only: 仅报告 Bug，不修改代码。
/benchmark: 性能基准测试。
Ship (发布):
/ship: 发布工程师视角，同步主分支、运行测试、推送、创建 PR。
/land-and-deploy: 合并 PR、等待 CI/部署、验证线上健康状况。
/canary: 发布后监控（金丝雀发布）。
/document-release: 自动更新项目文档。
Reflect (反思):
/retro: 工程回顾，分析团队表现、趋势和机会。
其他辅助/工具:
/browse: AI 浏览器控制技能。
/open-gstack-browser: 启动带有 AI 功能的定制浏览器。
/design-shotgun: 快速生成多个 UI 设计变体。
/design-html: 将设计图转换为生产级 HTML。
/investigate: 系统性根因调试。
/learn: 管理 gstack 的学习记忆。
/careful, /freeze, /guard: 安全防护措施。
/gstack-upgrade: 自升级。
/pair-agent: 多 AI 代理协调。
/setup-deploy: 部署配置。
最有价值的 5 个命令
从文档描述来看，以下 5 个命令构成了 gstack 核心工作流的关键环节，对于快速验证其价值最为重要：
/office-hours: 启动点。它是所有后续工作的基础，帮助你明确方向，避免做无用功。这是 "Think" 阶段的核心。
/autoplan: 规划集大成者。它将 CEO、设计、工程、开发体验的评审自动化，是 "Plan" 阶段的高效入口，可以快速生成全面的计划。
/review: 质量保证。在代码提交前进行审查，查找潜在问题，是 "Review" 阶段的核心。
/qa: 功能验证。通过真实浏览器测试，确保功能正常，是 "Test" 阶段的关键。
/ship: 发布自动化。完成最后的发布流程，是 "Ship" 阶段的核心。

## skill 学习

1. UI
```bash
// ui-ux-pro-max-skil 内置了页面模板和vue3语法框架
// 这段话里就包括了：产品调性（游戏化RPG）、
// 核心交互（资源分配）、
// 目标用户（年轻人）、
// 参考风格（具体游戏）
// 和要避开的雷区（传统理财软件的严肃感）

/ui-ux-pro-max 这是一个游戏化的人生RPG小程序。核心交互是'资源分配'——用户像玩策略游戏一样，在买房、旅行、学习等目标之间分配资金。设计风格要：年轻、有游戏感、但不幼稚。用色要清新，避免传统理财软件那种'严肃的蓝绿色'。参考风格：Monument Valley的极简几何+Duolingo的激励感。"


// npx skills add OthmanAdi/planning-with-files --skill planning-with-files -g
// 大项目使用
/planning-with-files-zh:plain
/planning-with-files-zh:satus
```
