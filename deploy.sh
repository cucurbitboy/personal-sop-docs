#!/usr/bin/env sh

# 确保脚本抛出遇到的错误
set -e

# 生成静态文件
pnpm docs:build

# 进入生成的文件夹
cd .vitepress/dist

# 放置 .nojekyll 以绕过 Jekyll 处理
touch .nojekyll

git init
git add -A
git commit -m 'deploy'

# 部署到 GitHub Pages
# 这里的 remote URL 也可以直接用 origin（如果你在 dist 目录下也配置了 remote，但通常重建目录后没有 remote）
# 所以直接指定完整的 SSH 地址最稳妥
git push -f git@github.com:cucurbitboy/personal-sop-docs.git master:gh-pages

cd -
