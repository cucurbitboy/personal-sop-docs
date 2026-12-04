---
firstRecorded: 2026-02-26
---

# RAG 与 GraphRAG

1. token 一个token约等于4个英文字符
 2. Chunking 文本切分，根据token数量切分文本，一般为1024个token。 chunk size 为切分的文本长度， chunk overlap 重叠数量为切分时重叠的token数量。
 3. embedding 文本向量化(数值数组)，将文本转换为向量表示，用于后续的相似度计算。
 4. chromadb 向量数据库(vector database)，用于存储和检索向量表示的文本。

## 传统RAG

- 传统RAG主要分为三个阶段：

1. 索引阶段（Indexing）：将文档（PDF,HTML TEXT等）切分后的chunk向量化（使用 Embedding 模型如 text-embedding-ada-002, bge-base-en）将每个 Chunk 转换为一个高维向量），然后存储到向量数据库中。
2. 查询阶段（Retrieval）：根据用户查询（使用相同的 Embedding 模型将用户问题也转换为一个向量），从向量数据库中检索出最相似的chunk（使用 ANN 算法搜索与问题向量最相似的 Top-K 个 Chunk 向量）。
3. 生成阶段（Generation）：将检索到的chunk与用户查询结合，使用语言模型生成答案。

- 传统RAG面临问题

1. 多跳推理（Multi-hop Inference）：传统RAG检索是基于语义相似性，无法理解chunk之间的逻辑关系，无法处理复杂的多跳问题。
2. 关系信息缺失（Relation Information Missing）：只存了chunking 块的向量表示，没有存储块之间的关系信息，无法处理复杂的查询。
3. 上下文冗余（Context Redundancy）：检索结果是原始的文本块，其中可能包含大量与当前问题无关的背景信息。这些无关信息大量占用LLM上下文空间（token），导致生成的答案质量下降。

- 解决方案：使用GraphRAG 结构化知识，将文档中的实体、关系和属性提取出来，构建知识图谱。然后，在查询阶段，根据用户查询和知识图谱，进行多跳推理，检索出与查询相关的实体和关系。最后，将检索到的信息与用户查询结合，使用语言模型生成答案。

## 知识图谱（Knowledge Graph）

1. 索引阶段-机构化知识（Knowledge Organization）：在索引阶段除了chunking 和 embedding，还需要将文档中的实体、关系和属性提取出来，构建知识图谱。
2. 检索阶段-支持多跳推理（Multi-hop Inference）：检索时不仅依赖向量相似性检索，还利用知识图谱的图遍历能力，根据用户查询和知识图谱，进行多跳推理，检索出与查询相关的实体和关系。
3. 生成阶段-提供精确的上下文：检索到的知识图谱子图，包含了与查询相关的实体和关系，将其与用户查询结合，使用语言模型生成答案。

4. 实体（Entity）：文档中的具体对象，如人、地点、组织等。
5. 关系（Relation）：实体之间的联系，如“是”、“属于”、“包含”等。
6. 属性（Attribute）：实体的特征，如“姓名”、“地址”、“年龄”等。

## GraphRAG 工作流程

1. 索引流程
分支 A (向量数据库): 对原始文档进行 Chunking -> 使用 Embedding 模型生成向量 -> 存储到向量数据库（如 FAISS）。
分支 B (知识图谱): 对原始文档进行 NLP 处理 -> 提取三元组 -> 存储到图数据库（如 Neo4j）。

## MEO（Multi-hop Entity-oriented）：扮演调度器的角色，不要用一个“万能”的模型去处理所有任务，而是让多个“专业化”的模型（专家）各司其职，由一个“调度员”根据输入来决定调用哪个或哪些专家
