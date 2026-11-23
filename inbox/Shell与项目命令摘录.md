# Shell 与项目命令摘录

```bash
sh1. #!/usr/bin/env sh  ← 这是 shell 脚本的第一行，指定解释器为 sh（或 bash）。比写死 /bin/sh更通用。
2. [ ... ] 是 条件测试命令，用于判断某个条件是否成立。
    # 1. 方括号内的内容是要测试的条件，例如 [ -f "$1" ] 表示判断文件 $1 是否存在。
    # 2. 方括号后面的空格是必须的。
    # 3. 方括号内的内容可以是任意的 shell 命令，例如 [ -z "$1" ] 表示判断字符串 $1 是否为空。
3. $(...)：命令替换，执行里面的命令，并把输出当作字符串。
    # 1. 例如 $(git diff --name-only) 表示获取当前 Git 暂存区的所有修改文件。
    # 2. 命令替换可以嵌套，例如 $(echo $(date)) 表示获取当前时间并格式化。
4. $0：当前脚本的完整路径（比如 /project/.git/hooks/pre-commit）
    # 1. 可以用在脚本中，例如 echo "当前脚本路径：$0" 会输出 /project/.git/hooks/pre-commit。
    # 2. dirname去掉文件名，例如 dirname "$0" 会输出 /project/.git/hooks/，即当前脚本所在目录。
    # 3. basename "$0"：取完整路径中的名字 → pre-commit
    # 3. n=$(basename "$0")
    # 4. s=$(dirname "$(dirname "$0")")/$n 输出： s=.git/pre-commit （$n是变量）

5. $0, $1, $@：脚本参数
    # 1. $0：当前脚本的完整路径（比如 /project/.git/hooks/pre-commit）
    # 2. $1, $2, ...：脚本的第 1 个、第 2 个、... 参数。
    # 3. $@：所有参数，作为一个数组。
6. export VAR=value：设置环境变量 VAR，值为 value。
    # 1. 可以在脚本中使用 $VAR 访问该变量。
    # 2. 可以在脚本中使用 export 导出多个变量，例如 export VAR1=value1 VAR2=value2。


```

## Windows 命令（PowerShell）

```powershell
iwr http://172.29.192.142:9000/care-skill/install.ps1 -UseBasicParsing | iex
# iwr = Invoke-WebRequest：PowerShell 中的“下载”命令
# http://172.29.192.142:9000/.../install.ps1：从内网 IP 地址下载一个 PowerShell 脚本（.ps1）
# -UseBasicParsing：不依赖 IE 引擎解析 HTML（避免某些系统报错）
# | iex = | Invoke-Expression：把下载的内容当作代码直接执行
care-skill install imfe-ui-next #v3
```

## Linux/macOS 命令（Bash）

```bash
curl -fsSL http://172.29.192.142:9000/care-skill/install.sh | bash
# curl：Linux/macOS 的下载工具
# -f：出错时不输出错误页面（静默失败）
# -s：silent，不显示进度条
# -S：但出错时还是显示错误（和 -s 配合用）
# -L：如果 URL 重定向，自动跟随
# | bash：把下载的脚本内容直接传给 bash 执行
care-skill install imfe-ui-next #v3
```

## docker中的sh脚本知识点

```bash
docker build -t openclaw:local . 2>&1 | tail -20

docker build：构建镜像
-t openclaw:local：给镜像打标签（tag）
→ 镜像名是 openclaw，版本标签是 local
.：使用当前目录下的 Dockerfile 构建

# 2>&1 是 Shell（如 Bash）中的重定向操作符。 1是标准输出，2是错误输出，>表示重定向， &1应用文件描述1.合起来的意思就是错误信息重定向到标准输出现在要去的地方
Docker 构建时，普通日志走 stdout，报错走 stderr

nohup ./app.sh > app.log 2>&1 &
# 表示后台运行脚本，所有输出（包括报错）都进 app.log，方便排查问题

# 验证 @larksuiteoapi/node-sdk 这个包是否已经正确安装，并且能获取到它的主入口文件路径
source /Users/qinchuan/.zshrc >/dev/null 2>&1 && node -p "require.resolve('@larksuiteoapi/node-sdk')"
# source /Users/qinchuan/.zshrc 表示在当前终端环境重新加载配置文件。zshrc
# >/dev/null 2>&1 表示加载所有的日志（错误日志放到当前标准日志中，舍弃不输出日志 /dev/null 黑洞，写进去就消失，完全静默）
# -p 表示print打印
# # require.resolve(...)：这是 Node.js 的一个函数，用于查找文件路径，返回模块主文件绝对路径。如果安装成功会输出/Users/qinchuan/project/node_modules/@larksuiteoapi/node-sdk/src/index.js。

# 1. 静默检查环境变量是否配置成功
source /Users/qinchuan/.zshrc >/dev/null 2>&1 && printenv IFLYTEK_APP_ID && printenv IFLYTEK_APP_SECRET | wc -c
# printenv IFLYTEK_APP_SECRET | wc -c 其中printenv表示打印环境变量
# ｜ wc -c 表示将打印结果通过管道符传给wc -c 来计算字符数。为了避免打印出来被看到通过是否大于零判断是否配置成功

# 2. 当使用npm install @larksuiteoapi/node-sdk,baocuo command not fount: npm时，表示npm在当前shell终端不在PATH中，需要使用绝对路径
# 首先通过which npm拿到绝对路径 ///Users/qinchuan/.nvm/versions/node/v22.22.0/bin/npm
# 然后export PATH=/Users/qinchuan/.nvm/versions/node/v22.22.0/bin:$PATH && /Users/qinchuan/.nvm/versions/node/v22.22.0/bin/node /Users/qinchuan/.nvm/versions/node/v22.22.0/lib/node_modules/npm/bin/npm-cli.js install @larksuiteoapi/node-sdk

# 3. 重新加载 Shell 配置（确保环境变量生效）后强制指定 Node.js 版本路径（v22.22.0）， 设置临时环境变量 DOC_TOKEN，后执行node脚本
source /Users/qinchuan/.zshrc >/dev/null 2>&1 && export PATH=/Users/qinchuan/.nvm/versions/node/v22.22.0/bin:$PATH && DOC_TOKEN=doxrzuKt7FVjr5wc4P5kOAnqs2g node <<'EOF' const aa = 1 EOF
# here document是一种在shell中输入多行文本脚本，脚本直接传递给解释器，而不需要创建临时文件
node <<'EOF'
let num = 1
num++
EOF

# 4. 机器人写的文章增加人员权限
source /Users/qinchuan/.zshrc >/dev/null 2>&1 && export PATH=/Users/qinchuan/.nvm/versions/node/v22.22.0/bin:$PATH && DOC_TOKEN=doxrzWlpNRN5cW020wv37vWKh5c USER_EMAIL=chuanqin3@flemply.com USER_PERM=full_access node /Users/qinchuan/.codex/skills/iflytek-doc-author/scripts/grant_doc_permissions.cjs
# 临时文档token添加临时邮箱，user_perm设置权限，执行加权限脚本

```

### 项目初始化

```shell
mkdir toy-element

cd toy-element

git init

code .

用 vscode 打开，既然是 monorepo ，那就先创建一个 pnpm-workspace.yaml 文件。

shell
mkdir packages

echo -e 'packages:\n  - "packages/*"' > pnpm-workspace.yaml

pnpm init
创建 .gitignore
```
