# Gitee Pages 部署指南

本指南将帮助你将当前的 SOP 知识库部署到 Gitee Pages，以便通过移动端访问。

## 1. 准备工作

项目已经配置好 VitePress 环境，并且包含自动部署脚本。

## 2. 创建 Gitee 仓库

1. 登录 [Gitee](https://gitee.com)。
2. 点击右上角的 `+` 号，选择 **新建仓库**。
3. 填写仓库名称（例如 `personal-sop-docs`）。
4. **初始化仓库**：不要勾选任何选项（不要勾选 README、gitignore 等），创建一个空仓库。
5. 点击 **创建**。

## 3. 推送代码到 Gitee

在当前项目根目录下，打开终端（Terminal），执行以下命令将本地代码推送到 Gitee：

```bash
# 初始化 git（如果尚未初始化）
git init

# 添加远程仓库地址（请替换 <你的Gitee地址>）
# 例如: git remote add origin git@gitee.com:username/personal-sop-docs.git
git remote add origin <你的Gitee仓库SSH或HTTPS地址>

# 提交代码
git add .
git commit -m "feat: init docs"

# 推送到远程 master 分支
git push -u origin master
```

## 4. 开启 Gitee Pages

1. 进入你的 Gitee 仓库页面。
2. 点击顶部菜单栏的 **服务** -> **Gitee Pages**。
3. 在配置页面：
   - **部署分支**：选择 `gh-pages`（注意：第一次部署前，你需要先运行下面的部署脚本生成 `gh-pages` 分支）。
   - **部署目录**：留空（默认为根目录）。
   - 勾选 **强制使用 HTTPS**（推荐）。
4. 点击 **启动** 或 **更新**。

> **注意**：如果还没有 `gh-pages` 分支，请先执行步骤 5 中的部署脚本。

## 5. 部署与更新

本项目提供了两种部署方式：

### 方式一：使用本地脚本一键部署（推荐）

每次你修改了文档后，只需运行以下命令：

```bash
npm run docs:deploy
# 或者
pnpm docs:deploy
```

该脚本会自动构建项目，并将生成的静态文件推送到远程仓库的 `gh-pages` 分支。推送成功后，Gitee Pages 通常会自动更新（Gitee Pro 版），如果是免费版，可能需要你手动去 Gitee Pages 页面点击 **更新** 按钮。

**重要配置修改：**
打开 `deploy.sh` 文件，找到以下行，将其修改为你的实际仓库地址：
```bash
# git push -f git@gitee.com:<USERNAME>/<REPO>.git master:gh-pages
```
去掉注释 `#` 并填入正确信息。

### 方式二：使用 Gitee Go (CI/CD)

项目已包含 `.gitee/workflows/deploy.yml` 配置文件。如果你开通了 Gitee Go 服务，推送到 `master` 分支后会自动触发构建和部署。

## 6. 移动端访问验证

部署完成后，Gitee Pages 会提供一个网址（例如 `https://yourname.gitee.io/personal-sop-docs`）。

1. 复制该网址。
2. 在手机浏览器中打开。
3. 验证：
   - 页面加载是否正常。
   - 点击左上角菜单按钮，侧边栏是否能正常展开/折叠。
   - 内容排版是否适配手机屏幕。

## 常见问题

- **样式丢失/路径错误**：如果在 Gitee Pages 上访问时样式乱了，可能是 `base` 路径配置不对。
  - 打开 `.vitepress/config.mts`。
  - 找到 `base: '/personal-sop-docs/',`（根据你的仓库名修改）。
  - 取消注释并保存，然后重新运行部署脚本。

祝你使用愉快！
