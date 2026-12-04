---
firstRecorded: 2026-11-23
---

# Docker Compose 实践

## docker-compose / docker compose区别

```bash

// 通过docker compose启动中间件需要进入yml配置的同级目录：
// 通过docker compose version查看版本V2版本用空格docker compose，V1版本用-线docker-compose，V1在逐步放弃
// 如果配置文件不是docker-compose.yml默认名称才需要通过 -f 指定文件

docker compose up -d  # 启动服务（后台运行）
docker compose down # 停止并移除服务
docker-compose -f docker-compose.yml up -d
```

## spirit-fox项目

```bash
// myslq和redis启动脚本
docker run -d \
  --name spirit-fox-mysql \
  -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=123456 \
  -e MYSQL_DATABASE=spirit-fox \
  -v mysql-data:/var/lib/mysql \
  mysql:8.0 \
  --character-set-server=utf8mb4 \
  --collation-server=utf8mb4_unicode_ci \
  --default-time-zone='+8:00'


docker run -d \
  --name spirit-fox-mysql \
  -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=123456 \
  -e MYSQL_DATABASE=spirit-fox \
  -v mysql-data:/var/lib/mysql \
  mysql:8.0 \
  --character-set-server=utf8mb4 \
  --collation-server=utf8mb4_unicode_ci \
  --default-time-zone='+8:00'
  
// 管理命令
// 1. 查看容器状态
docker ps | grep spirit-fox
# 或更详细的格式
docker ps --format '{{.Names}}\t{{.Status}}\t{{.Ports}}' | grep -i mysql

// 2. 启动服务器
# 停止服务
docker stop spirit-fox-mysql spirit-fox-redis
# 启动已停止的容器
docker start spirit-fox-mysql spirit-fox-redis

// 3.删除容器
# 强制删除容器（保留数据卷）
docker rm -f spirit-fox-mysql spirit-fox-redis
# 完全清理（包括数据）
docker volume rm mysql-data
```
