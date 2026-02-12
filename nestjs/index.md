# 学习笔记

1. [项目搭建](./notes/项目搭建.md)
2. [nest.js 专题](./notes/nest.js专题.md)
3. [SQL 专题](./notes/SQL%E8%AF%AD%E6%B3%95%E7%9F%A5%E8%AF%86%E7%82%B9%E6%95%B4%E7%90%86.md)

本地启动pqsql数据库

```bash
# 1. 启动数据库容器
docker run -d \
  --name pgsql \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=12345 \
  -e POSTGRES_USER=pg \
  -e POSTGRES_DB=tzyx_db \
  -v ~/pgsql/data:/var/lib/postgresql/data \
  -v ~/pgsql/init:/docker-entrypoint-initdb.d \
  postgres:16

# 2. 进入pgsql 容器
docker exec -it pgsql psql -U pg -d tzyx_db
# 默认postgres 用户登录
docker exec -it pgsql psql -U postgres -d tzyx_db
# 说明：
# -it：交互式终端
# pgsql：你的容器名
# -U pg：使用你创建的用户 pg
# -d tzyx_db：连接到目标数据库
# ----------
# 进入容器内的数据库后，常用查看表结构的命令（在 psql 中执行）
# \dt 列出当前数据库中所有表
# \dt+ 列出表并显示更多详细信息（如大小、注释）
# \d 表名 查看某张表的结构（字段、类型、约束等）例如：\d users
# \d+ 表名 查看表结构 + 注释、存储信息
# \l 列出所有数据库
# \du 列出所有用户/角色
# \dn 列出所有 schema
# \q 退出 psql

# 列出所有表只查看不交互
docker exec -i pgsql psql -U pg -d tzyx_db -c "\dt"

# 查看 users 表结构只查看不交互
docker exec -i pgsql psql -U pg -d tzyx_db -c "\d users"

# Mac 专属版本（数据持久化到用户目录，避免权限/路径问题）
# docker run -d \
#   --name pgsql \          # 容器命名（方便管理）
#   -p 5432:5432 \          # 端口映射：主机5432 → 容器5432（PostgreSQL默认端口）
#   -e POSTGRES_PASSWORD=12345 \  # 设置数据库超级管理员（postgres）密码
#   -e POSTGRES_USER=pg \          # 可选：自定义用户名（默认postgres）
#   -e POSTGRES_DB=tzyx_db \              # 可选：初始化默认数据库（否则需手动创建）
#   -v ~/pgsql/data:/var/lib/postgresql/data \  # 数据持久化：Mac用户目录 → 容器数据目录
#   -v ~/pgsql/init:/docker-entrypoint-initdb.d \ # 初始化脚本目录：Mac用户目录 → 容器初始化脚本目录
#   postgres:latest  # 使用最新版PostgreSQL镜像（也可指定版本如postgres:16）


# 当使用访达开发文件后会自动创建 .DS_Store 文件，初始化时候需要注意，避免报错
# ls -la  # 查看是否有 .DS_Store、.git 等。
# rm -f .DS_Store
# ls -la ~/pgsql/data/会返回total 0 表示没有文件
# 删除所有内容，包括隐藏文件
rm -rf ~/pgsql/data/*
rm -rf ~/pgsql/data/.* 2>/dev/null || true 
# ⚠️ 注意：rm -rf ~/pgsql/data/.* 会尝试删除 . 和 ..，所以加 2>/dev/null || true 忽略错误。
```

## docker 启动minio

```bash
docker run -d \
  --name minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e "MINIO_ROOT_USER=minio" \
  -e "MINIO_ROOT_PASSWORD=minioadmin" \
  -v ~/minio/data:/data \
  -v ~/minio/config:/root/.minio \
  --restart=always \
  minio/minio:latest \
  server /data --console-address ":9001"


# -p 9000:9000 MinIO API 端口（用于程序上传/下载）
# -p 9001:9001 MinIO Web 控制台端口（浏览器管理界面）
# -v ~/minio/data:/data 挂载本地目录，持久化存储文件
# --restart=always 开机自启
# --console-address ":9001" 启用新版 Web 控制台
```

## 数据库一键启动

```bash
docker-compose up -d
```

### 单个run启动,复制 docker-start-script.sh 中的某个脚本内容到本地运行

```
[查看 API 文档](http://localhost:3000/api-docs)
调试模式使用  npm run start:debug /// chrome://inspect/#devices
1. docker build -t nest:1.0 . -f Dockerfile_pm2 // 指定使用 Dockerfile_pm2 构建
2. 制作nest镜像：docker build -t nest:1.0 . // 默认使用 Dockerfile 构建，生产环境推荐使用 pm2 运行
3. docker exec -it nest:1.0 /bin/sh // 进入容器内部，没有bash 环境，只能使用 sh 命令
4. docker exec -it nest:1.0 /bin/bash // 进入容器内部 bash 环境
```

### graphQL

```javascript
// 启动过一个服务
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

const typeDefs = `
    type Query {
        hello: String
    }
`
const resolvers = {
    Query: {
        hello: () => 'Hello World!',
    },
}

const server = new ApolloServer({
    typeDefs, // 定义 schema 类型
    resolvers, // 定义解析器，处理查询、变更等数据返回
});
const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
});

// todoList-update.dto.ts 定义更新 todoList 的 dto
// GraphQL 主要是定义 schema 和 resolver 两部分，schema 是 Query、Mutation 的结构，resolver 是它的实现。
// 可以在 playground 里调用接口，也可以在 react 里用 @appolo/client 调用。

// restful项目中;
// import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
// export class UpdateTodoListDto {
//   @IsNotEmpty()
//   @IsNumber()
//   id: number;
// }

// graphql项目中
// import { InputType, Int, Field } from '@nestjs/graphql';
// export @InputType()
// class UpdateTodoListInput {
//   @Field(() => Int)
//   id: number;
//   @Field()
//   content: string;
// }


export class UpdateTodoList {
  id: number;
  content: string;
}
```
