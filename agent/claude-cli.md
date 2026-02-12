# [搜索skill](https://github.com/langgenius/dify) 例如：/skills add <https://github.com/langgenius/dify/tree/main/.claude/skills/frontend-testing>

## 命令行工具

```bash
rm -rf ~/.claude*
claude --verbose doctor

# 你可以通过 Spotlight 搜索（Cmd + Space，输入 “Terminal”）打开。
cd ～
ls -la | grep .claude.json  # 查看 .claude.json 文件位置
"hasCompletedOnboarding": true # 表示已经完成了注册流程

nvm use lts/krypton # 切换到 Node.js 24 版本
claude # 启动命令行工具
```

### 使用技巧

#### 开启深度思考

```bash
think harder
ultrathink
step-by-step reasoning
# 加以上关键词可以开启深度思考提高回答质量但时间会长
```

### 使用 /clear 清除历史记录，减少上下文占用空间

### 一个大工程可以先让他生成list plain text，再根据list plain text 进行一步一步询问

### /model模型切换（切换 Claude Sonnet 4（默认，性价比高）和 Claude Opus（Max 用户专属，性能更强）。）

推荐用法：个人 + 项目分开
个人、通用（commit 规范、设置偏好、通用工作流等）
→ 放在 ~/.cursor/skills/
→ 所有项目共享，无需每个项目复制。
项目/团队专属（本仓库的代码规范、部署流程、业务术语等）
→ 放在项目里的 .cursor/skills/
→ 可以提交到 git，团队拉代码即有一致的 skill。
不建议把个人 skill 建在 ~/.cursor/skills-cursor/，那是 Cursor 内置 skill 用的目录。

### skill

[一个skill仓库](https://skillsmp.com/zh)
1、scripts：存放执行脚本
2、references：存放按需加载的详细文档，如表结构定义，API 规范，代码片段等。
3、SKILL. md：核心指令、触发条件、执行指引等。

1. 设置存储库：/plugin marketplace add anthropics/skills (同时也可也设置别的库，仓库名/项目名。 /plugin marketplace add vuejs-ai/skills)
安装指定插件/plugin install formatter@your-org# 注意格式：插件名@市场名/plugin install my-first-plugin@test-marketplace
2. 查看搜索plugin  /plugin
3. 已安装的skill 位置：/Users/qinchuan/.claude/plugins/marketplaces
4. 可以在GUI的marketplaces中安装也可以直接/plugin install feature-dev安装
5. skill-creator  <https://github.com/anthropics/skills/tree/main/skills/skill-creator>
6. <https://github.com/obra/superpowers>

7. npx skills add vuejs-ai/skills 通过这个安装会下载到.agent/skill下
