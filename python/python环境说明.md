---
firstRecorded: 2026-11-23
---

# 本机 Python 环境记录

本MacBook5上的python环境说明（关于pyenv / venv / conda / uv）

- venv：轻量级包隔离 → 解决“不同项目依赖冲突”
（每个项目都应该建立一个虚拟环境，1. 通过pip freeze > requirements.txt导出依赖包列表，2. 通过pip install -r requirements.txt安装依赖包）
- pyenv：Python 版本切换 → 解决“需要多个 Python 版本”
- conda：全能型环境+包管理 → 解决“复杂科学计算依赖”
- UV: 新一代Python包和项目管理工具。它使用Rust语言编写
建议： 一般用pyenv+venv，当需要复杂的科学计算依赖时才用conda
建议：目前电脑用有conda三个环境，暂不激活使用
建议：每次新项目先创建/激活虚拟环境在pip安装依赖（pyhton -m venv venv / source venv/bin/activate）

```bash
// 建议：退出项目要deactivate，进入新项目要deactivate，可以通过which判断当前虚拟环境
.../LangChainQwen main ✘!⇡ py v3.13.0 > which python
/Users/qinchuan/Documents/person/agent/LangChainQwen/venv/bin/python
```

## 系统默认python版本为2.7

个人项目不用也不动，给自动自带的macos使用

## 安装了pyenv 用来下载/管理不同版本的python,目前安装了3.13.1

```bash
pyenv install 3.13.1
pyenv versions # 列出本地安装的所有版本
#   system
# * 3.13.0 (set by /Users/qinchuan/.pyenv/version)

# 全局设为 3.11.1
pyenv global 3.11.1

# 当前项目设为 3.11.2（生成 .python-version 文件）
pyenv local 3.11.1

python --version  # → Python 3.11.1

```

## venv web项目（课程demo）采用python 自带的包虚拟环境隔离(Python 3.3+ 内置模块，用于创建轻量级虚拟环境)

```bash
python -m venv venv

source venv/bin/activate

# 激活后，pip install 只影响这个 venv
pip install django==3.2

# 退出
deactivate
```

### 以上两个方法组合用于常规的web开发（Django/Flash）

```bash
pyenv install 3.11.1
pyenv local 3.11.1          # 切换 Python 版本
python -m venv .venv        # 用这个版本创建虚拟环境
source .venv/bin/activate   # 激活隔离的包环境
pip install -r requirements.txt
```

## conda （主要用于数据科学、机器学习、科研，既可以管理python版本也可以管理不同版本的包环境隔离）

注意：

1. conda环境 ≠ venv环境； conda的python是conda环境自带的python，而venv的python是你指定的python版本
2. pyenv 修改的是 PATH，让你的 python 命令指向某个版本，而conda 有自己的 python 可执行文件，激活环境后会临时覆盖 PATH，两者通过 shell 的 PATH 优先级 决定当前用哪个，不会互相删除或破坏对方
3. 虽然能共存，但不建议在一个项目中同时依赖 pyenv 和 conda 来管理 Python。因为两者都需要activate来激活环境，容易混淆

```bash
# 创建名为 myenv 的环境，指定 Python 3.10
conda create -n myenv python=3.10

# 激活
conda activate myenv

# 安装包（来自 conda 仓库）
conda install numpy pandas scikit-learn

# 也可以用 pip（来自 PyPI）
pip install flask

# 退出
conda deactivate
```

### UV

```bash
uv init uv-demo // 初始化如下目录
cd uv-demo
uv venv //这个命令会在项目目录下创建一个.venv目录，包含虚拟环境
source .venv/bin/activate // 激活虚拟环境
uv add numpy pandas // 安装最新版本的numpy和pandas，并自动更新pyproject.toml文件中的依赖信息
uv run main.py // 当前虚拟环境下运行

uv lock // 创建uv.lock固定版本

// .gitignore：Git忽略文件
// .python-version：Python版本信息
// main.py：主程序文件
// pyproject.toml：项目配置文件
// README.md：项目说明文件

```
|命令						|描述			|
|:-:						|:-:			|
|uv init <项目名>			|创建新项目		|
|uv venv					|创建虚拟环境	|
|uv add <包名>				|添加依赖		|
|uv remove <包名>			|移除依赖		|
|uv run <脚本>				|运行脚本		|
|uv lock					|生成锁文件		|
|uv sync					|同步环境与依赖	|
|uv python install <版本>	|安装Python版本	|
|uv tool install <工具>		|安装Python工具	|
|uvx <工具> [参数]			|运行Python工具	|

### 类/方法下警告波浪号，是因为编辑器与当前python环境不一致

```bash
langchain_core.messages 实际可以正常导入（命令行已验证 OK）。报错是因为你的 IDE（VS Code 的
  Pylance）选择的 Python 解释器，和实际安装包的环境不一致。

  修复方法

  在 VS Code 中切换解释器：

  1. Cmd+Shift+P 打开命令面板
  2. 输入并选择 Python: Select Interpreter
  3. 选择项目的虚拟环境：
  ./venv/bin/python
  4. 重新加载窗口：Cmd+Shift+P → Developer: Reload Window
```
