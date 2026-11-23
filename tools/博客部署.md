# GitHub Pages 部署指南

本指南将帮助你将当前的 SOP 知识库部署到 GitHub Pages。

## 1. 准备工作

项目已经配置好 VitePress 环境，并且包含 GitHub Actions 自动部署流程。

## 2. 创建 GitHub 仓库

1. 登录 [GitHub](https://github.com)。
2. 点击右上角的 `+` 号，选择 **New repository**。
3. 填写仓库名称：`personal-sop-docs`（与配置中的 `base` 保持一致）。
4. 选择 **Public**（GitHub Pages 免费版需要公开仓库，Pro版支持私有）。
5. **不要**勾选 "Initialize this repository with a README" 等选项，创建一个空仓库。
6. 点击 **Create repository**。

## 3. 推送代码到 GitHub

在当前项目根目录下，打开终端（Terminal），执行以下命令将本地代码推送到 GitHub（我们已经为你配置好了 Remote）：

```bash
# 确认远程仓库地址是否正确
git remote -v
# 应该显示: origin git@github.com:cucurbitboy/personal-sop-docs.git (fetch/push)

# 提交更改
git add .
git commit -m "feat: switch to github pages"

# 推送到远程 master/main 分支
git push -u origin main
# 如果本地是 master 分支：
# git push -u origin master
```

## 4. 开启 GitHub Pages

1. 进入你的 GitHub 仓库页面。
2. 点击顶部的 **Settings** 选项卡。
3. 在左侧菜单中找到 **Pages**。
4. 在 **Build and deployment** 部分：
   - **Source**: 选择 **GitHub Actions**。
5. 配置完成后，GitHub Actions 会自动运行构建和部署流程。

## 5. 部署与更新

### 方式一：GitHub Actions (推荐)

项目已包含 `.github/workflows/deploy.yml` 配置文件。每次你推送到 `main` 或 `master` 分支后，GitHub 会自动触发构建和部署。

你可以在仓库的 **Actions** 选项卡查看构建进度。

### 方式二：本地脚本部署

如果你不想使用 GitHub Actions，也可以使用本地脚本手动部署：

```bash
pnpm docs:deploy
```

这会将构建后的文件推送到 `gh-pages` 分支。此时你需要在 Settings -> Pages 中将 Source 改回 **Deploy from a branch**，并选择 `gh-pages` 分支。

## 6. 访问你的文档

部署成功后，你的文档地址通常是：
`https://cucurbitboy.github.io/personal-sop-docs/`

> **注意**：如果访问出现 404 或样式丢失，请检查 `.vitepress/config.mts` 中的 `base` 配置是否与你的仓库名一致。

祝你使用愉快！
