---
firstRecorded: 2026-11-23
---

# NVM 与 Node.js 环境配置

Node.js 开发环境配置指南，使用 nvm 管理多版本 Node.js。

## 安装 nvm

官方文档：https://nodejs.org/zh-cn/download

```bash
# 下载并安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash

# 代替重启 shell（立即生效）
\. "$HOME/.nvm/nvm.sh"
```

## 安装 Node.js

```bash
# 下载并安装 Node.js 24
nvm install 24

# 验证 Node.js 版本
node -v  # 应输出 "v24.18.0"

# 验证 npm 版本
npm -v   # 应输出 "11.16.0"
```

## 全局工具安装

```bash
# 安装腾讯 AI CodeBuddy
npm install -g @tencent-ai/codebuddy-code
```

## nvm 常用命令

```bash
# 列出所有可安装的版本
nvm ls-remote

# 安装指定版本
nvm install 20.11.0

# 切换到指定版本
nvm use 20

# 查看已安装的版本
nvm ls

# 设置默认版本
nvm alias default 24

# 卸载指定版本
nvm uninstall 18
```

## 故障排查

### nvm 命令未找到

重新加载配置文件：

```bash
source ~/.bashrc
# 或
source ~/.zshrc
```

### npm 全局包安装权限问题

使用 nvm 管理的 Node.js 不需要 sudo 权限：

```bash
# 正确方式（无需 sudo）
npm install -g some-package
```
