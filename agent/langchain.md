---
firstRecorded: 2026-02-12
---

# LangChain 学习笔记

1. 官方文档（首选，最权威）
LangChain 官方指南（Python）：<https://python.langchain.com/docs/get_started/introduction>
优势：结构清晰，从入门到进阶全覆盖，包含核心模块、API 细节、示例代码。
重点看：Get Started（快速入门）、Modules（核心模块详解）、Use Cases（场景化教程，如 RAG、Agents）。
LangChain.js 文档（JS/TS 开发者）：<https://js.langchain.com/docs/get_started/introduction>
LangServe 部署文档：<https://python.langchain.com/docs/langserve/（生产级部署必备）>
2. 官方示例仓库（动手练）
GitHub 示例库：<https://github.com/langchain-ai/langchain/tree/master/examples>
包含大量可直接运行的代码（RAG、Agents、多模态、本地化 LLM 等），直接克隆到本地调试。
3. 入门教程与实战博客
LangChain 中文教程（易理解）：
掘金《LangChain 从入门到实战》：<https://juejin.cn/column/7235849189883416637（适合中文开发者，带项目案例）。>
知乎《LangChain 核心模块详解》：<https://zhuanlan.zhihu.com/p/642886197（概念> + 代码结合）。
英文优质教程：
DeepLearning.AI 《LangChain for LLM Application Development》：<https://www.deeplearning.ai/short-courses/langchain-for-llm-application-development/（Andrew> Ng 团队出品，免费，入门首选）。
Towards Data Science 博客：搜索 “LangChain RAG tutorial”“LangChain Agents example”，有大量实战案例。
--

模型列表 <https://github.com/datawhalechina/self-llm/blob/master/support_model.md#glm-47-flash>

## 基础概念

机器学习基础概念
<https://www.runoob.com/ml/ml-tutorial.html>

AI 应用场景
《AI 未来进行时》李开复著

AI 工具
Ollama
<https://www.runoob.com/ollama/ollama-tutorial.html>

Comfy UI
<https://www.aileading.cn/docs/comfyui/install-comfyui.html>

教程资料推荐
赋范大模型技术公益社区
<https://kq4b3vgg5b.feishu.cn/wiki/JuJSwfbwmiwvbqkiQ7LcN1N1nhd>

彬彬侠 langchain 教程
<https://blog.csdn.net/u013172930/category_12952584.html?spm=1001.2014.3001.5482>

图灵课堂
<https://www.yuque.com/aaron-wecc3/dhluml/aq1qlv37kgzznpfh> 密码：ghkq

## docker 启动 ollama

```bash
# 拉取 Docker 镜像：
docker pull ollama/ollama
# 推荐：挂载到当前用户的 ~/ollama 目录（~ 等价于 /Users/你的用户名）
docker run -d -p 11434:11434 -v ~/ollama:/root/.ollama --name ollama ollama/ollama
# 运行容器：CPU 模式
# docker run -d -p 11434:11434 -v /data/ollama:/root/.ollama --name ollama ollama/ollama
# 运行容器：GPU 模式
# docker run --gpus=all -d -p 11434:11434 -v /data/ollama:/root/.ollama --name ollama ollama/ollama

# 进入容器 bash 下并下载模型
docker exec -it ollama /bin/bash
# 下载一个模型
ollama pull deepseek-r1:8b

```

### 配置 ollama 服务

```bash
# vim /etc/systemd/system/ollama.service
[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"
Environment="OLLAMA_ORIGINS=*"
Environment="OLLAMA_MODELS=~/ollama"
Environment="OLLAMA_KEEP_ALIVE=24h"
# systemctl daemon-reload 
# systemctl restart ollama
```

### 测试 ollama 服务

```bash
# 例如下载并运行 deepseek-r1 的 1.5b 模型
ollama run deepseek-r1:1.5b
```

### 常用命令

```bash
# 常用命令
# 模型管理
# 命令 功能说明
ollama list # 查看本地已有的模型列表
ollama pull <model> # 从官方或私库拉取模型（如：ollama pull llama3:8b）
ollama push <model> # 推送本地模型到远程服务器（需登录）
ollama rm <model> # 删除本地模型
ollama show <model> # 显示模型详细元数据（参数、模板等）
# 交互管理
# 命令 功能说明
ollama run <model> # 内部也会调用 API 运行
ollama ps # 运行中对话
ollama run <model> # 运行并交互使用某个模型（如：ollama run llama3）
ollama run <model> --verbose # 打印出运行过程详细交互信息
ollama stop <model-name> # 关闭模型
/set nothink think # 设置是否开启深度思考
ctrl+d或/bye # 退出交互模式
# 系统管理
# 命令 功能说明
ollama serve # 启动本地 HTTP API 服务（默认 11434）
ollama purge # 删除所有未使用模型和缓存
ollama --help # 查看所有命令帮助    
ollama purge # 删除所有未使用模型和缓存
ollama --help # 查看所有命令帮助
```

### LangCahin LCEL类似Unix的管道符

```python
# 1. 设置提示词模板，2. 调用模型传入模板。3. 输入解析器
# 传统写法（繁琐）
  filled_prompt = prompt.format(topic="LangChain中的Agent概念")
  raw_response = llm.invoke(filled_prompt)
  response = StrOutputParser().parse(raw_response)

  # LCEL写法（简洁）
  chain = prompt | llm | StrOutputParser()
  response = chain.invoke({"topic": "LangChain中的Agent概念"})
```
