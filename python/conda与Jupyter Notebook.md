---
firstRecorded: 2026-11-23
---

# Conda 与 Jupyter Notebook

一句话conda 是一个包管理器和环境管理器，用于安装和管理多个版本的软件包和依赖项，同时创建和管理不同的环境。
conda 分为 anaconda 和 miniconda
anaconda 是一个包含了许多常用库的集合 版本
miniconda 是精简版本（只包含conda、pip、zlib、python 以及它们所需的包），剩余的通过 conda install command 命令自行安装即可
[什么是conda](./python环境说明.md)

## 安装conda

miniconda 官网：<https://conda.io/miniconda.html>
anaconda 官网：<https://www.anaconda.com/download>

## 常规使用命令

```bash
conda --version # 查看版本
conda env list  # 查看环境
conda config --get channels # 查看镜像源


conda create -n env_name python=3.8 # 创建环境
conda activate env_name # 激活环境
conda deactivate # 退出环境
conda install package_name # 安装包
conda remove package_name # 卸载包

conda create -n torch --clone base2 # 克隆环境

conda remove -n env_name python=3.8 # 删除环境
conda remove -n env_name --all # 删除环境及下所有包
conda config --add channels conda-forge # 添加镜像源
conda config --set channel_priority flexible # 设置镜像源优先级


# 注！安装特定版本的包，conda用“=”，pip用“==”
conda activate env_name  #  进入环境
conda install numpy=1.93
pip  install numpy==1.93

conda install -n env_name gatk  # 将 gatk 安装都 指定env_name中
which gatk  # 查看 gatk 安装位置路径

conda list
conda list -n env_name  # 查看 env_name 下的库
conda remove --name env_name gatk

conda deactivate # 安装完之后记得退出环境

```

## 卸载conda（6.39G后面不玩机器学习留着卸载用哈）

清理：rm -rf /opt/anaconda3
删除 ~/.bash_profile中anaconda的环境变量
删除Anaconda的可能存在隐藏的文件
rm -rf ~/.condarc ~/.conda ~/.continuum
经过以上步骤后，Anaconda 就被彻底删除了。

## [是什么是Jupyter Notebook](https://zhuanlan.zhihu.com/p/33105153)

简单来说就是可以执行的代码的markdown文档，conda中是自带的,可以在conda环境中直接运行

## 安装Jupyter Notebook

```bash
conda install -n env_name jupyter notebook
```

## 当然如果直接用python也可以安装

```bash
pip3 install --upgrade pip # 首先升级最新pip
pip3 install jupyter notebook

jupyter notebook # 终端启动
jupyter notebook --port <port_number> # 指定端口号启动
jupyter notebook --no-browser # 启动服务不打开浏览器
```

```text
conda create -n LangChainQwen python=3.12
```
