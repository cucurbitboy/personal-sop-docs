
# 启动 PostgreSQL

docker run -d \
  --name pgsql \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=12345 \
  -e POSTGRES_USER=pg \
  -e POSTGRES_DB=tzyx_db \
  -v ~/pgsql/data:/var/lib/postgresql/data \
  -v ~/pgsql/init:/docker-entrypoint-initdb.d \
  postgres:16

# 启动 MySQL

# 注意：M1/M2/M3 芯片 Mac 可能需要指定 --platform linux/amd64，或者使用 arm64 兼容镜像

docker run -d \
  --name mysql_db \
  -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=12345 \
  -e MYSQL_USER=guset \
  -e MYSQL_PASSWORD=12345 \
  -e MYSQL_DATABASE=nestjsrealworld \
  -v ~/mysql/data:/var/lib/mysql \
  -v ~/mysql/conf:/etc/mysql/conf.d \
  -v ~/mysql/init:/docker-entrypoint-initdb.d \
  mysql:8.0 \
  --default-authentication-plugin=mysql_native_password

# 启动 Redis

# 预先创建配置目录，否则挂载可能会被当成目录创建

# mkdir -p ~/redis/data ~/redis/conf

# touch ~/redis/conf/redis.conf

docker run -d \
  --name redis_cache \
  -p 6379:6379 \
  -v ~/redis/data:/data \
  -v ~/redis/conf/redis.conf:/usr/local/etc/redis/redis.conf \
  redis:7.0 \
  redis-server /usr/local/etc/redis/redis.conf --appendonly yes --requirepass "12345"

# 应为启动时候设置了密码，所有连接都需要密码认证

# 1. docker exec -it container_name /bin/sh

# 2. redis-cli

# 3. AUTH 12345

# redis://:12345@127.0.0.1:6379

# 启动 MinIO

# 预先创建数据目录，否则挂载可能会被当成目录创建

# mkdir -p ~/minio/data

# 注意：如果遇到 "Unknown xl header version" 错误，说明数据目录是由更新版本的 MinIO 创建的

# 解决方法：删除旧数据目录重新开始，或使用相同/更新的版本

# 删除数据目录命令：rm -rf ~/minio/data

docker run -d \
  --name minio_storage \
  -p 9000:9000 \
  -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  -v ~/minio/data:/data \
  minio/minio:RELEASE.2024-12-13T22-19-12Z \
  server /data --console-address ":9001"

# AccessKey: jkE2p71GduKwb0kenfPw SECRETkEY: 1eFpAjr95XKubRvSgNeP0Wyp2iTWKi0TPEyz8xF1

# S3 连接字符串格式: s3://minioadmin:minioadmin@localhost:9000

# 启动 etcd

# 预先创建数据目录，否则挂载可能会被当成目录创建

# mkdir -p ~/etcd/data

# 注意：单节点 etcd 配置

# 错误原因：--initial-cluster 和 --initial-advertise-peer-urls 中的地址必须一致

# 如果遇到地址解析问题，可以使用 host 网络模式（备选方案见下方注释）

docker run -d \
  --name etcd_server \
  -p 2379:2379 \
  -p 2380:2380 \
  -v ~/etcd/data:/etcd-data \
  quay.io/coreos/etcd:v3.5.9 \
  /usr/local/bin/etcd \
  --name=etcd-server \
  --data-dir=/etcd-data \
  --listen-client-urls=<http://0.0.0.0:2379> \
  --advertise-client-urls=<http://127.0.0.1:2379> \
  --listen-peer-urls=<http://0.0.0.0:2380> \
  --initial-advertise-peer-urls=<http://127.0.0.1:2380> \
  --initial-cluster=etcd-server=<http://127.0.0.1:2380> \
  --initial-cluster-token=etcd-cluster-1 \
  --initial-cluster-state=new

# --listen-client-urls=<http://0.0.0.0:2379：监听所有接口的客户端连接>

# --advertise-client-urls=<http://127.0.0.1:2379：告知客户端使用的地址>

# --initial-advertise-peer-urls=<http://127.0.0.1:2380：节点间通信地址>

# --initial-cluster=etcd-server=<http://127.0.0.1:2380：集群初始配置>

# etcd 访问信息

# API 端点: <http://localhost:2379>

# 健康检查: curl <http://localhost:2379/health>

# 使用 etcdctl 连接: etcdctl --endpoints=<http://localhost:2379> endpoint health

# 启动 Nacos

# Nacos 需要 MySQL 作为数据存储（如果使用 standalone 模式，可以使用内置数据库）

# 预先创建数据目录和日志目录

# mkdir -p ~/nacos/logs ~/nacos/conf

docker run -d \
  --name nacos_server \
  -p 8848:8848 \
  -p 9848:9848 \
  -e MODE=standalone \
  -e SPRING_DATASOURCE_PLATFORM=mysql \
  -e MYSQL_SERVICE_HOST=host.docker.internal \
  -e MYSQL_SERVICE_PORT=3306 \
  -e MYSQL_SERVICE_DB_NAME=nacos_config \
  -e MYSQL_SERVICE_USER=mysql_user \
  -e MYSQL_SERVICE_PASSWORD=12345 \
  -e MYSQL_SERVICE_DB_PARAM=characterEncoding=utf8&connectTimeout=1000&socketTimeout=3000&autoReconnect=true&useSSL=false&allowPublicKeyRetrieval=true \
  -v ~/nacos/logs:/home/nacos/logs \
  nacos/nacos-server:v2.3.0

# Nacos 访问信息

# 控制台: <http://localhost:8848/nacos>

# 默认用户名: nacos

# 默认密码: nacos

# 注意：如果使用 MySQL 模式，需要先在 MySQL 中创建 nacos_config 数据库

# 并执行 Nacos 提供的 SQL 初始化脚本（通常在 Nacos 的 conf 目录下）

# 启动 RabbitMQ（含管理控制台）

# 管理控制台端口：15672；AMQP 端口：5672

docker run -d \
  --name rabbitmq_server \
  -p 5672:5672 \
  -p 15672:15672 \
  -e RABBITMQ_DEFAULT_USER=guest \
  -e RABBITMQ_DEFAULT_PASS=guest \
  -v ~/rabbitmq/data:/var/lib/rabbitmq \
  rabbitmq:3.13-management

# 启动 MongoDB

# 预先创建数据目录

# mkdir -p ~/mongodb/data

docker run -d \
  --name mongodb_db \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=mongoadmin \
  -e MONGO_INITDB_ROOT_PASSWORD=12345 \
  -v ~/mongodb/data:/data/db \
  mongo:7.0

# 连接字符串格式: mongodb://mongoadmin:12345@localhost:27017
