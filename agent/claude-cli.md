---
firstRecorded: 2026-02-12
---

# Claude Code 使用笔记

[速查手册](https://mp.weixin.qq.com/s/KXtVEn08HOe8k2zktAqJ0w)
[拼车](https://ctok.ai/claude-code-cheatsheet)

## 版本更新

```bash
claude --version
pnpm update -g @anthropic-ai/claude-code --registry=https://registry.npmjs.org/
# tips：升级后可能有错误:Error: claude native binary not installed., 需要手动运行了 install.cjs，重新下载了 native binary -->
node ~/Library/pnpm/global/5/node_modules/@anthropic-ai/claude-code/install.cjs

/model claude-opus-4-8[1m] // 开启上下文长度设置
```

## mcp

```bash
claude mcp list # 会查询所有project级别和user级别的mcp
claude mcp remove serena --scope project   # 删除项目级
claude mcp remove serena --scope user      # 删除全局级
claude mcp add test-mcp --scope user # 增加mcp
# mcp 位置示例：
/Users/qinchuan/Documents/iflytek/2026/health-assessment-platform-web/.mcp.json项目级地址
~/.claude/mcp.json 用户级地址

## 两个配置文件区别
~/.claude.json # 配置mcp，会话历史
~/.claude/setting.json # 配置默认模型、hooks
```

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

## 常用指令

```bash
/clear # 清除历史记录，减少上下文占用空间； 同时也可使用 /compact压缩历史对话，保持语义，缩小token占用
```

## skill

- 所有skill统一规划  ~/.claude/skills 下面，codex可以直接读取到，但是claude code和cursor等无法扫描到，故而需要建立软连接
- 可以链接整个目录（目标目录存在则不行，目前只能通过单个skill建立链接）
ln -s ~/.agents/skills ~/.claude/skills
ln -s ~/.agents/skills ~/.cursor/skills
<!-- // 也可以单个skill建立软件里 -->
ln -s ~/.agents/skills/d2c-setup ~/.claude/skills/d2c-setup
ln -s ~/.agents/skills/d2c-setup ~/.cursor/skills/d2c-setup

ln -s ~/.agents/skills/d2c ~/.claude/skills/d2c
ln -s ~/.agents/skills/d2c-analyze ~/.claude/skills/d2c-analyze
ln -s ~/.agents/skills/d2c-codegen ~/.claude/skills/d2c-codegen
ln -s ~/.agents/skills/d2c-fetch ~/.claude/skills/d2c-fetch
<!-- 配置完可以直接执行：/d2c https://mastergo.iflytek.com/file/xxxxx?layer_id=yyy。CC 会自动完成：获取设计稿 → 语义分析 → 生成代码
也可以分开执行：
/d2c-fetch https://mastergo.iflytek.com/file/xxxxx?layer_id=yyy  获取设计稿
/d2c-analyze 语义分析
/d2c-codegen --framework vue --style tailwind --typescript  生成代码指定技术站 -->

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

## Claude Code 安装

```bash
// 1. 安装node环境要求(node > 20)
npm install -g @anthropic-ai/claude-code
claude --version

// 2. base url和api_key
// 2.1 windows进入C:\Users\域账号\.claude\settings.json，mac和linux进入~/.claude\setting.json，如果不存在手动创建文件填入以下内容
{
    "env": {
        "ANTHROPIC_AUTH_TOKEN": "sk-xxxxxxx",
        "ANTHROPIC_BASE_URL": "xxxxxxxxxxx"
    }
}
// 2.1 使用环境变量(备选)注意：这些环境变量将在当前终端会话中生效。如需永久配置，请将其添加到 ~/.bashrc、~/.zshrc 或相应的配置文件中
export ANTHROPIC_BASE_URL="xxxxxxxxx"
export ANTHROPIC_AUTH_TOKEN="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
// 2.3 使用cc-switch动态切换

# 3. 公司需要配置统计工具，将统计工具放到二进制文件夹下 /usr/local/bin。实际我放在/Users/qinchuan/Documents/soft/shifteng 故而需要配置环境变量，如果放在bin下就不需要配置
# 3.1 # 赋予执行权限
chmod +x shifteng
# 3.2 处理 MacOS 安全拦截（首次运行必做，避免“无法验证开发者”提示）
xattr -d com.apple.quarantine shifteng
# 3.3 编辑 zsh 配置文件
vim ~/.zshrc
export PATH=$PATH:/Users/qinchuan/Documents/soft


启动统计： shifteng run claude

# 同步当前项目下所有的会话数据
shifteng sync claude       
# 同步当前项目下指定的会话数据       
shifteng sync claude -s <session_id>

shifteng --log --debug run claude   # 启动Claude，并开启日志输出

```

1. /plugin
```bash  
// 插件定义和命令方式：示例目录：.claude/commands/opsx
// 斜杠命令位于 commands/ 目录,每个命令 = 一个 Markdown 文件,文件名 = 命令名
// commands/opsx === /opsx:apply

// 插件安装范围建议： 团队工具 → 项目范围； 个人效率工具 → 用户范围

插件测试： claude --plugin-dir ./opsx
```

2. 配置一个 MySQL MCP server（推荐）。在 ~/.claude.json 或 ~/Library/Application
Support/Claude/claude_desktop_config.json 里加一个，比如：
{
"mcpServers": {
  "mysql": {
	"command": "npx",
	"args": ["-y", "@benborla29/mcp-server-mysql"],
	"env": {
	  "MYSQL_HOST": "127.0.0.1",
	  "MYSQL_PORT": "3306",
	  "MYSQL_USER": "root",
	  "MYSQL_PASS": "123456",
	  "MYSQL_DB": "spirit-fox"
	}
  }
}
}
1. 重启 Claude Code 后我就能用 MySQL 工具了。
2. 走 Bash 用 mysql CLI（不需要 MCP，立即可用）：
mysql -h127.0.0.1 -uroot -p123456 spirit-fox -e "SHOW TABLES;"
2. 这种方式我现在就能跑，只是每条 SQL 都通过 shell 走，没有专门的 MCP 工具体验好。

10. 常见的斜杠命令
- 命令	用途
/bug	报告错误（将对话发送给 Anthropic）
/clear	清除对话历史
/compact [instructions]	压缩对话，可选择焦点说明
/config	查看/修改配置
/cost	显示令牌使用统计
/doctor	检查 Claude Code 安装的健康状况
/help	获取使用帮助
/init	使用 CLAUDE.md 指南初始化项目
claude --resume	列出所有历史会话供选择恢复
claude -c 或 claude --continue	继续最近一次会话（回答你的问题）
/status	查看账户和系统状态
/terminal-setup	安装 Shift+Enter 换行键绑定（仅限 iTerm2 和 VSCode）
/vim	进入 vim 模式以切换插入和命令模式

- 多agent
1. Subagent 通常靠主会话给一段明确 prompt 开始工作。它有自己的上下文窗口，不继承主会话上下文，可以使用指定工具。
任务结束后，它把结果返回给主会话，不会把完整搜索过程一股脑倒回来（请使用Explore subagent只读登录相关文件，返回主要调用链及你觉得最值得看的三个点）
2. /subtask 继承主任务上下文的子任务代理，用于同一个上下文同时开启多个子任务（/fork基于当前上下文给我一些登录建议）

11. 常用的快捷键
- 使用 # 快速记忆
  - 通过以 # 开始输入来即时添加记忆。
- 始终使用描述性变量名
  - 系统会提示你选择要将其存储在哪个记忆文件中。
- 终端中的换行
  使用以下方式输入多行命令：
  - 快速转义：输入 \ 后按 Enter。
  - 键盘快捷键：Option+Enter（或配置后的 Shift+Enter）。
  - 在终端中设置 Option+Enter：
    - 对于 Mac Terminal.app
      1. 打开设置 → 配置文件 → 键盘
      2. 勾选”将 Option 键用作 Meta 键”
    - 对于 iTerm2 和 VSCode 终端：
      1. 打开设置 → 配置文件 → 按键
      2. 在常规设置下，将左/右 Option 键设置为”Esc+”
    - iTerm2 和 VSCode 用户提示：在 Claude Code 中运行 /terminal-setup 以自动配置 Shift+Enter 作为更直观的替代方案。有关配置详情，请参见官方文档：设置中的终端设置。
- Vim 模式
  - Claude Code 支持一部分 Vim 键绑定，可以通过 /vim 启用或通过 /config 配置。
  - 支持的功能包括：
    - 模式切换：Esc（到 NORMAL），i/I，a/A，o/O（到 INSERT）。
    - 导航：h/j/k/l，w/e/b，0/$/^，gg/G。
    - 编辑：x，dw/de/db/dd/D，cw/ce/cb/cc/C，.（重复）。

## Claude Code Router 与 cc-switch

claude code router 是在本地起一个代理服务，通过该服务中转可以在claude中同时使用多个模型，而cc-switch 只是改变环境地址切换模型使用。Claude Code Router 是“后端中转站”，cc-switch 是“前端配置开关”

claude --permission-mode acceptEdits	自动接受文件编辑，命令需确认, 安全性中适合日常开发
claude --permission-mode auto	AI 自主决策是否需要确认，安全线中，智能平衡，在熟悉项目、好的模型下可以尝试
claude --dangerously-skip-permissions	全部操作无确认，安全心极低，建议新分支/worktree沙箱下执行
想要持久化不是每次执行都带参数的话，可以在project/。claude/settings.json>permissions.mode = "acceptEdits" // 或 "mode": "auto" // 切勿设为 "dangerouslySkip" 除非明确需要

~/.claude.json 把配置和运行时缓存/历史混在一起,所以显得乱、显得长。115.9 KB 里:

  ① projects — 63KB,占一半以上(可清理)
  39 个项目条目,每个记录的是这个目录下用 Claude Code 的运行时状态,不是配置。每条里的字段几乎全是缓存:
  - lastSessionMetrics / lastModelUsage / lastCost / lastDuration / lastTotalInputTokens... —
  上次会话的统计数据,纯展示用,删了下次自动重建
  - exampleFiles / reactVulnerabilityCache — 扫描缓存
  - lastSessionId — 用于 --continue 续接上次对话
  - history — 你在该项目输入过的 prompt 历史(你这边全是 0,说明没存)
  - ⚠️ 少数有真配置:mcpServers(项目级
  MCP)、allowedTools、hasTrustDialogAccepted(信任目录,删了会重新弹信任确认)、enabledMcpjsonServers

  ② cachedGrowthBookFeatures — 17.7KB(可删)
  Anthropic 的功能开关(A/B 实验/灰度)缓存,启动时会重新拉取。纯缓存。

  ③ 真正的配置(都很小,千万别动):
  - mcpServers(1.8KB)— 你的 MCP 服务器,包括刚配的 mysql
  - skillUsage / pluginUsage / tipsHistory — 使用频率统计,影响推荐排序
  - userID / machineID / hasCompletedOnboarding / 各种 *MigrationComplete — 身份和迁移标记,删了可能触发重新引导
  能安全去掉的

  MCP启动失败原因：
  Bash(claude mcp get mysql-spirit-fox 2>&1)
    ⎿  mysql-spirit-fox:
         Scope: User config (available in all your projects)
         Status: ✓ Connected
         Type: stdio
         Command: /Users/qinchuan/.nvm/versions/node/v22.22.0/bin/npx
         Args: -y @benborla29/mcp-server-mysql
         Environment:
           PATH=/Users/qinchuan/.nvm/versions/node/v22.22.0/bin:/usr/local/bin:/usr/bin:/bin
           MYSQL_HOST=127.0.0.1
           MYSQL_PORT=3306
           MYSQL_USER=root
           MYSQL_PASS=123456
           MYSQL_DB=spirit-fox
           ALLOW_INSERT_OPERATION=false
           ALLOW_UPDATE_OPERATION=false
           ALLOW_DELETE_OPERATION=false
           ALLOW_DDL_OPERATION=false

       To remove this server, run: claude mcp remove "mysql-spirit-fox" -s user

                                                                                       12:28 AM claude-opus-4-8
  ⏺ 已修复,现在 ✓ Connected。

    根因:你的 node 是 nvm 的懒加载 shell 函数,真正的二进制在 /Users/qinchuan/.nvm/versions/node/v22.22.0/bin/node。MCP
    启动子进程时不是交互式 shell,继承的 PATH 里没有 nvm 的 bin 目录。于是 npx 能启动(走了绝对路径),但它内部再调用 node
    时就报 env: node: No such file or directory,进程直接退出。

    修复:给这个 server 显式加了 PATH 环境变量,把 nvm 的 bin 目录放在最前面。

    需要重启 Claude Code 让客户端重新拉起这个 server 才能在会话里用上。

    另外,失败的 browser-tools-mcp、chrome-devtools、playwright、super-shell 是同一个病因(都走 nvm 的
    npx)。要不要我用同样的方式把它们一起修了?

统一根因:所有失败的 server 都依赖 nvm 的 node,而 nvm 的 node 在你这是个懒加载 shell 函数,真二进制和 npx 都在
  /Users/qinchuan/.nvm/versions/node/v22.22.0/bin/。Claude Code 拉起 stdio server 时是非交互进程,PATH
  里没这个目录,于是要么命令找不到(裸 npx),要么 npx 内部调 node 报 env: node: No such file or directory。

  统一修法:绝对路径调 npx + 给每个 server 显式设 PATH,把 nvm bin 放最前。

  两个后续提醒:
  - 重启 Claude Code 才能让这些 server 在当前会话内真正可用(list 检测的是配置层连通性,会话内的客户端连接需要重连)。
  - PATH 写死了版本号 v22.22.0。哪天你 nvm 升级 node 版本,这 6 个 server
  会再次全挂。想一劳永逸的话,可以把当前版本软链到固定路径(如 ln -sf ~/.nvm/versions/node/v22.22.0
  ~/.nvm/current),配置里改用 ~/.nvm/current/bin,以后切版本只动这个软链。需要的话我帮你弄。

## ctrl+c/ctrl+d

使用 /exit或者/quit更加语义化，退出前先/const确认token消耗，同时/state查看可有未完成的任务，可以通过/save导出有价值的对话，
如果没有导出，下次也可以claude --continue查看最近一次对话，或者claude --resume交互式选择历史会话，或者直接claude就是开启新会话

## mcp和skill一样不是渐进式，进入一项目只开启需要的mcp

claude mcp stop <服务名>
claude mcp start <服务名>
claude mcp status / claude mcp list 查看mcp状态，或者直接 /mcp
```bash
  // 目标:让 MCP 配置不再绑死 node 版本号,以后 nvm 升级版本时不用再改 6 个 server。
  // 核心思路:加一层稳定软链 ~/.nvm/current 指向当前版本,配置只认这个软链;换版本时只改软链一处。

  // 操作步骤:

  # 1. 看清现状(确认 current 不存在、default alias 指向)
  ls -la ~/.nvm/                      # 有 alias / versions
  ls -1 ~/.nvm/versions/node/         # 已装的版本
  cat ~/.nvm/alias/default            # → lts/jod,即 node 22 线

  # 2. 建稳定软链(-s 软链, -f 强制覆盖幂等, -n 避免链到已有目录内部)
  ln -sfn ~/.nvm/versions/node/v22.22.0 ~/.nvm/current

  # 3. 验证软链能解析 node(注意:直接调 npx 不设 PATH 仍会报错,这是正常的)
  ~/.nvm/current/bin/node -v                                     # ✓
  env PATH="$HOME/.nvm/current/bin:/usr/bin:/bin" ~/.nvm/current/bin/npx -v  # ✓

  # 4. 每个 server: remove 再 add,命令路径和 PATH 都换成 current
  #    (claude mcp 不支持原地改,只能重建)
  claude mcp remove "<name>" -s user
  claude mcp add <name> -s user \
    -e PATH="$HOME/.nvm/current/bin:/usr/local/bin:/usr/bin:/bin" \
    [-e 其它环境变量...] \
    -- "$HOME/.nvm/current/bin/npx" <原 args>

  # 5. 验证
  claude mcp list

  // 几个关键认知点(这些是你最容易踩的):

  // 1. 为什么必须显式设 PATH:你的 node 是 nvm 的懒加载 shell 函数,只在交互式 shell 存在。MCP
  // 拉起的是非交互子进程,继承的 PATH 没有 nvm bin。npx 脚本头是 #!/usr/bin/env node,PATH 里没 node 就报 env: node: No
  // such file or directory。所以"命令绝对路径"和"环境变量 PATH"两件事都得做。
  // 2. 为什么用软链而不是直接写版本号:解耦。nvm install v24 && 切换 后,只需 ln -sfn ~/.nvm/versions/node/v24.x.x
  // ~/.nvm/current 一条命令,6 个 server 全部自动跟上,不用动配置。
  // 3. 以后换 node 版本的唯一动作:
  // ln -sfn ~/.nvm/versions/node/<新版本> ~/.nvm/current
  // 3. 然后重启 Claude Code 即可。
```
