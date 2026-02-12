#!/usr/bin/env sh

# 确保脚本抛出遇到的错误
set -e

# 生成静态文件
pnpm docs:build

# 进入生成的文件夹
cd .vitepress/dist

# 放置 .nojekyll 以绕过 Gitee/GitHub 对下划线文件的处理
touch .nojekyll

git init
git add -A
git commit -m 'deploy'

# 部署到 Gitee Pages
# 请将下面的 <USERNAME> 替换为你的 Gitee 用户名
# 请将 <REPO> 替换为你的仓库名称
# git push -f git@gitee.com:<USERNAME>/<REPO>.git master:gh-pages

echo "构建完成！请手动运行 git push 命令推送到远程仓库的 pages 分支。"
echo "示例: git push -f git@gitee.com:your_name/your_repo.git master:gh-pages"

cd -
