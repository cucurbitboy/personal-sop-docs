---
firstRecorded: 2026-11-23
---

# Husky 提交钩子

## Husky 是什么，解决什么问题？

1. 是一个解决git提交规范的工具
2. 默认情况下 .git/hooks/ 不随仓库提交，新员工 clone 后没有GIT规范。Husky 把 git生命周期脚本放在项目根目录 .husky/，可提交到 Git，团队共享同一套「提交前/提交时/推送前」的检查，统一提交规范。

常见布局：

```bash
project-root/
├── .husky/
│   └── pre-commit   ← 真正的用户钩子脚本
└── .git/
    └── hooks/
        └── pre-commit  ← 当前这个通用执行器
```

## 如何使用 Husky

1. 安装 Husky 依赖

    ```bash
    npm install husky --save-dev
    ```

2. 初始化 Husky 钩子（会在 .husky/ 目录下创建 git 钩子脚本， 或者在 package.json 中添加 "prepare": "husky install"，在npm install 时自动运行）

    ```bash
    npx husky install
    ```

3. 实际生效的钩子脚本（会在 .husky/commit-msg > npx --no-install commitlint --edit "$1"）

    ```bash
    npx husky add .husky/commit-msg 'npx --no-install commitlint --edit "$1"'

    1. $1：Git 在 commit-msg 阶段传入的临时文件路径，里面是本次的 commit message。
    npx --no-install commitlint --edit $1：用 commitlint 校验该文件；不通过则 exit 非 0，Git 会中止提交。
    这是你唯一需要维护的「业务」hook 文件；其它在 .husky/_/ 下的都是 Husky 自动生成的壳。
    
    2. 跳过所有 Husky：HUSKY=0（例如 HUSKY=0 git commit -m "wip"）。
    ```
