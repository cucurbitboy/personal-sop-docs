---
firstRecorded: 2026-11-23
---

# Nginx 学习笔记

## 一、Nginx 简介

Nginx（读作 "engine-x"）是一款高性能的 HTTP 和反向代理服务器，也是一个 IMAP/POP3/SMTP 代理服务器。

### 核心特性

- **高并发**：单机支持数万并发连接
- **低内存**：占用资源少
- **反向代理**：负载均衡、动静分离
- **热部署**：不停机更新配置和二进制文件
- **模块化**：功能可扩展

### 主要应用场景

1. **静态资源服务器** - 托管 HTML、CSS、JS、图片等静态文件
2. **反向代理** - 转发请求到后端应用服务器
3. **负载均衡** - 分发流量到多个后端服务
4. **API 网关** - 统一入口、限流、鉴权
5. **HTTPS 终端** - SSL 证书处理

---

## 二、Ubuntu 安装 Nginx

### 1. 更新源并安装

```bash
# 更新 apt 源
sudo apt-get update

# 安装 nginx
sudo apt-get install nginx -y

# 安装后自动启动，浏览器访问服务器 IP 即可看到默认页面
```

### 2. 查看版本

```bash
nginx -v
# 输出: nginx version: nginx/1.18.0 (Ubuntu)

# 查看详细编译信息
nginx -V
```

### 3. 检查安装

```bash
# 查看进程
ps aux | grep nginx

# 查看监听端口
sudo netstat -tlnp | grep nginx
# 或
sudo ss -tlnp | grep nginx
```

---

## 三、systemctl 服务管理命令

```bash
# 查看状态
sudo systemctl status nginx

# 启动
sudo systemctl start nginx

# 停止
sudo systemctl stop nginx

# 重启（会中断服务）
sudo systemctl restart nginx

# 重新加载配置（不中断服务，推荐）
sudo systemctl reload nginx

# 设置开机自启
sudo systemctl enable nginx

# 取消开机自启
sudo systemctl disable nginx
```

## 四、Nginx 原生命令

```bash
# 测试配置文件语法
sudo nginx -t

# 显示测试配置及内容
sudo nginx -T

# 重新加载配置（等同 systemctl reload）
sudo nginx -s reload

# 优雅停止（处理完当前请求）
sudo nginx -s quit

# 快速停止
sudo nginx -s stop

# 重新打开日志文件（日志切割后使用）
sudo nginx -s reopen

# 指定配置文件启动
sudo nginx -c /etc/nginx/nginx.conf
```

---

## 五、目录结构

Ubuntu 下 Nginx 的默认目录结构：

```text
/etc/nginx/                     # 配置目录
├── nginx.conf                  # 主配置文件
├── sites-available/            # 所有可用站点配置
│   └── default                 # 默认站点配置
├── sites-enabled/              # 已启用站点（软链接到 sites-available）
│   └── default -> ../sites-available/default
├── conf.d/                     # 额外配置目录
├── modules-enabled/            # 已启用模块
├── mime.types                  # MIME 类型定义
└── fastcgi_params              # FastCGI 参数

/var/www/html/                  # 默认网站根目录
/var/log/nginx/                 # 日志目录
├── access.log                  # 访问日志
└── error.log                   # 错误日志

/usr/sbin/nginx                 # 主程序
```

---

## 六、主配置文件详解

### nginx.conf 基本结构

```nginx
# 全局块 - worker 用户、进程数、日志等
user www-data;
worker_processes auto;
pid /run/nginx.pid;
error_log /var/log/nginx/error.log;

# events 块 - 网络连接
events {
    worker_connections 768;
    # multi_accept on;
}

# http 块 - HTTP 服务配置
http {
    # 基础设置
    sendfile on;
    tcp_nopush on;
    types_hash_max_size 2048;

    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # SSL 配置
    ssl_protocols TLSv1 TLSv1.1 TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    # 日志
    access_log /var/log/nginx/access.log;

    # Gzip 压缩
    gzip on;

    # 引入其他配置文件
    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;

    # server 块 - 虚拟主机
    server {
        listen 80;
        server_name example.com;

        location / {
            root /var/www/html;
            index index.html;
        }
    }
}
```

### 核心指令说明

| 指令 | 说明 |
|------|------|
| `worker_processes` | 工作进程数，通常设置为 `auto`（等于 CPU 核心数） |
| `worker_connections` | 每个进程最大连接数 |
| `listen` | 监听端口 |
| `server_name` | 域名匹配 |
| `root` | 网站根目录 |
| `index` | 默认索引文件 |
| `location` | URL 匹配规则 |

---

## 七、实战：静态站点部署

### 场景：部署简历静态页面

#### 1. 创建网站目录

```bash
sudo mkdir -p /var/www/resume-site
sudo chown -R www-data:www-data /var/www/resume-site
sudo chmod -R 755 /var/www/resume-site
```

#### 2. 配置站点

编辑 `/etc/nginx/nginx.conf`，在 `http` 块中添加：

```nginx
# IP 直接访问 - 简历站点（域名未备案时使用）
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name 117.72.24.93 _;

    access_log /var/log/nginx/resume-site-access.log;
    error_log /var/log/nginx/resume-site-error.log;

    root /var/www/resume-site;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ =404;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 3. 域名配置（备案后使用）

```nginx
server {
    listen 80;
    server_name resume.qinhuansky.com;

    root /var/www/resume-site;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

#### 4. 应用配置

```bash
# 测试配置
sudo nginx -t

# 重新加载
sudo systemctl reload nginx
```

---

## 八、反向代理配置

### 基本反向代理

```nginx
server {
    listen 80;
    server_name api.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 反向代理关键参数

| 参数 | 作用 |
|------|------|
| `proxy_pass` | 后端服务地址 |
| `proxy_http_version 1.1` | 使用 HTTP/1.1（支持长连接和 WebSocket） |
| `proxy_set_header Host` | 传递原始 Host 头 |
| `proxy_set_header X-Real-IP` | 传递真实客户端 IP |
| `proxy_set_header X-Forwarded-For` | 追加转发路径中的所有 IP |
| `proxy_set_header X-Forwarded-Proto` | 传递原始协议（http/https） |

---

## 九、负载均衡

### 基本负载均衡

```nginx
# 定义上游服务器
upstream backend {
    server 192.168.1.10:8080;
    server 192.168.1.11:8080;
    server 192.168.1.12:8080;
}

server {
    listen 80;
    server_name example.com;

    location / {
        proxy_pass http://backend;
    }
}
```

### 负载均衡策略

```nginx
# 1. 轮询（默认）
upstream backend {
    server server1.com;
    server server2.com;
}

# 2. 权重轮询
upstream backend {
    server server1.com weight=3;
    server server2.com weight=1;
}

# 3. IP hash（同一 IP 固定到同一台服务器）
upstream backend {
    ip_hash;
    server server1.com;
    server server2.com;
}

# 4. 最少连接
upstream backend {
    least_conn;
    server server1.com;
    server server2.com;
}

# 5. 备用服务器
upstream backend {
    server server1.com;
    server server2.com backup;  # 主服务器故障时才使用
}
```

---

## 十、location 匹配规则

### 匹配优先级（从高到低）

```nginx
# 1. 精确匹配 =
location = /login {
    # 只匹配 /login
}

# 2. 前缀匹配（优先） ^~
location ^~ /static/ {
    # 匹配 /static/ 开头，不再进行正则匹配
}

# 3. 正则匹配 ~ (区分大小写) 或 ~* (不区分)
location ~* \.(jpg|png|gif)$ {
    # 匹配图片文件
}

# 4. 前缀匹配（普通）
location /api/ {
    # 匹配 /api/ 开头
}

# 5. 通用匹配
location / {
    # 匹配所有请求
}
```

---

## 十一、HTTPS 配置

### 使用 Let's Encrypt 免费证书

```bash
# 1. 安装 Certbot
sudo apt update
sudo apt install certbot python3-certbot-nginx -y

# 2. 自动配置证书（推荐）
sudo certbot --nginx -d example.com -d www.example.com

# 3. 仅申请证书（手动配置）
sudo certbot certonly --nginx -d example.com

# 4. 测试自动续期
sudo certbot renew --dry-run

# 5. 查看证书
sudo certbot certificates
```

### HTTPS 配置示例

```nginx
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name example.com;

    # 证书路径
    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;

    # SSL 优化
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_session_tickets off;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256';
    ssl_prefer_server_ciphers off;

    # HSTS 强制 HTTPS
    add_header Strict-Transport-Security "max-age=63072000" always;

    root /var/www/html;
    index index.html;
}

# HTTP 自动跳转 HTTPS
server {
    listen 80;
    server_name example.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 十二、常见问题排查

### 1. `nginx -t` 配置测试失败

**问题：`a duplicate default server for 0.0.0.0:80`**

```text
2026/07/03 15:45:08 [emerg] 101113#101113: a duplicate default server for 0.0.0.0:80 in /etc/nginx/nginx.conf:68
```

**原因**：多个 server 块设置了 `default_server`。

**解决方法**：

```bash
# 方法1: 删除 Ubuntu 默认站点（推荐）
sudo rm /etc/nginx/sites-enabled/default

# 方法2: 在其中一个 server 块中去掉 default_server 关键字

# 重新测试
sudo nginx -t
sudo systemctl restart nginx
```

### 2. 403 Forbidden

**原因**：文件权限问题或找不到索引文件。

```bash
# 检查权限
ls -la /var/www/your-site/

# 修复权限
sudo chown -R www-data:www-data /var/www/your-site
sudo chmod -R 755 /var/www/your-site

# 检查 SELinux（CentOS）
sudo getenforce
```

### 3. 502 Bad Gateway

**原因**：后端服务未启动或无法访问。

```bash
# 检查后端服务
curl localhost:3000

# 检查 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log

# 检查防火墙
sudo ufw status
```

### 4. 504 Gateway Timeout

**原因**：后端响应超时。

```nginx
# 增加超时时间
location / {
    proxy_pass http://backend;
    proxy_connect_timeout 60s;
    proxy_send_timeout 60s;
    proxy_read_timeout 60s;
}
```

### 5. 端口被占用

```bash
# 查看 80 端口占用
sudo lsof -i :80
sudo netstat -tlnp | grep :80

# 停止 Apache（如果冲突）
sudo systemctl stop apache2
sudo systemctl disable apache2
```

### 6. 域名无法访问

```bash
# 检查 DNS 解析
nslookup example.com
dig example.com

# 检查防火墙
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw reload

# 检查云服务器安全组是否开放 80/443
```

---

## 十三、性能优化

### 1. Gzip 压缩

```nginx
http {
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 256;
    gzip_types
        text/plain
        text/css
        application/json
        application/javascript
        text/xml
        application/xml
        application/xml+rss
        text/javascript
        image/svg+xml;
}
```

### 2. 静态资源缓存

```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    access_log off;
}
```

### 3. 连接优化

```nginx
events {
    worker_connections 10240;
    use epoll;
    multi_accept on;
}

http {
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    keepalive_requests 100;

    # 客户端缓冲
    client_body_buffer_size 128k;
    client_max_body_size 10m;
    client_header_buffer_size 1k;

    # 超时
    client_body_timeout 12;
    client_header_timeout 12;
    send_timeout 10;
}
```

### 4. 限流

```nginx
# 定义限流区
limit_req_zone $binary_remote_addr zone=mylimit:10m rate=10r/s;

server {
    location /api/ {
        # 应用限流：每秒 10 个请求，突发 20 个
        limit_req zone=mylimit burst=20 nodelay;
        proxy_pass http://backend;
    }
}
```

---

## 十四、日志管理

### 日志格式自定义

```nginx
http {
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for" '
                    '$request_time $upstream_response_time';

    access_log /var/log/nginx/access.log main;
}
```

### 常用日志字段

| 字段 | 含义 |
|------|------|
| `$remote_addr` | 客户端 IP |
| `$remote_user` | 认证用户 |
| `$time_local` | 请求时间 |
| `$request` | 请求方法+URL |
| `$status` | 响应状态码 |
| `$body_bytes_sent` | 响应大小 |
| `$http_referer` | 来源页面 |
| `$http_user_agent` | User-Agent |
| `$request_time` | 请求处理耗时 |
| `$upstream_response_time` | 后端响应耗时 |

### 日志切割

创建 `/etc/logrotate.d/nginx`（Ubuntu 默认已配置）：

```text
/var/log/nginx/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        [ -f /var/run/nginx.pid ] && kill -USR1 `cat /var/run/nginx.pid`
    endscript
}
```

### 查看日志

```bash
# 实时查看访问日志
sudo tail -f /var/log/nginx/access.log

# 实时查看错误日志
sudo tail -f /var/log/nginx/error.log

# 统计访问最多的 IP
sudo awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -10

# 统计 404 错误
sudo grep '" 404 ' /var/log/nginx/access.log | wc -l

# 统计访问最多的 URL
sudo awk '{print $7}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -10
```

---

## 十五、安全加固

### 1. 隐藏版本信息

```nginx
http {
    server_tokens off;
}
```

### 2. 禁用不安全的 HTTP 方法

```nginx
location / {
    if ($request_method !~ ^(GET|POST|HEAD)$ ) {
        return 405;
    }
}
```

### 3. 防止图片盗链

```nginx
location ~* \.(jpg|jpeg|png|gif)$ {
    valid_referers none blocked example.com *.example.com;
    if ($invalid_referer) {
        return 403;
    }
}
```

### 4. 添加安全响应头

```nginx
server {
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'" always;
}
```

### 5. 限制访问 IP

```nginx
location /admin/ {
    allow 192.168.1.0/24;
    allow 10.0.0.1;
    deny all;
}
```

---

## 十六、实战案例

### 案例1：Vue/React 单页应用（SPA）

```nginx
server {
    listen 80;
    server_name spa.example.com;
    root /var/www/spa;
    index index.html;

    # 关键：所有路由都返回 index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理
    location /api/ {
        proxy_pass http://localhost:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 案例2：Node.js 应用

```nginx
upstream nodejs {
    server 127.0.0.1:3000;
    keepalive 64;
}

server {
    listen 80;
    server_name app.example.com;

    location / {
        proxy_pass http://nodejs;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 案例3：多站点部署

```nginx
# 站点1
server {
    listen 80;
    server_name site1.example.com;
    root /var/www/site1;
    index index.html;
}

# 站点2
server {
    listen 80;
    server_name site2.example.com;
    root /var/www/site2;
    index index.html;
}

# 站点3：反向代理
server {
    listen 80;
    server_name api.example.com;
    location / {
        proxy_pass http://localhost:8080;
    }
}
```

---

## 十七、常用命令速查

```bash
# 服务管理
sudo systemctl start nginx      # 启动
sudo systemctl stop nginx       # 停止
sudo systemctl restart nginx    # 重启
sudo systemctl reload nginx     # 重载配置
sudo systemctl status nginx     # 查看状态
sudo systemctl enable nginx     # 开机自启

# 配置管理
sudo nginx -t                   # 测试配置
sudo nginx -T                   # 显示配置内容
sudo nginx -s reload            # 重载配置
sudo nginx -s stop              # 停止

# 日志查看
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# 进程/端口
ps aux | grep nginx
sudo netstat -tlnp | grep nginx
sudo ss -tlnp | grep nginx

# 站点管理
sudo ln -s /etc/nginx/sites-available/site.conf /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/site.conf

# SSL 证书
sudo certbot --nginx -d example.com
sudo certbot renew --dry-run
sudo certbot certificates
```

---

## 十八、参考资源

- [Nginx 官方文档](http://nginx.org/en/docs/)
- [Nginx 中文文档](https://www.nginx.cn/doc/)
- [Let's Encrypt](https://letsencrypt.org/)
- [Certbot](https://certbot.eff.org/)
- [SSL 配置生成器](https://ssl-config.mozilla.org/)
- [SSL Labs 测试](https://www.ssllabs.com/ssltest/)

---

## 十九、部署经验记录

### 2026-07-03 简历站点部署

**场景**：华为云域名 `qinhuansky.com` 未备案，使用 IP `117.72.24.93` 直接访问。

**遇到的问题**：

1. **`duplicate default server for 0.0.0.0:80`**
   - 原因：Ubuntu 默认站点 `/etc/nginx/sites-enabled/default` 和自定义配置都设置了 `default_server`
   - 解决：`sudo rm /etc/nginx/sites-enabled/default`

**关键配置**：

```nginx
# IP 直接访问（域名未备案时）
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name 117.72.24.93 _;

    root /var/www/resume-site;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

**经验总结**：

- Ubuntu Nginx 默认会启用一个 `default` 站点，自定义配置时需要先禁用
- IP 访问推荐用 `default_server` + `server_name _` 兜底任意域名
- 备案期间可以先用 IP 访问，备案后添加域名 server 块即可，无需删除 IP 配置

## nginx + acme.sh 部署 HTTPS 笔记（qinhuansky.com）

> 服务器公网 IP：117.72.24.93
> 系统：Ubuntu，nginx 1.24.0
> 证书工具：/root/.acme.sh（acme.sh）
> 证书文件：/etc/nginx/ssl/qinhuansky.com.cer（full chain）、/etc/nginx/ssl/qinhuansky.com.key

## 一、覆盖域名与验证方式

- 域名：`qinhuansky.com`、`www.qinhuansky.com`、`resume.qinhuansky.com`、`www.resume.qinhuansky.com`
- 密钥类型：ECC / ec-256
- 验证方式：**webroot 模式**（根目录 `/var/www/acme-webroot`）

## 二、排查步骤（按时间顺序）

1. **检查环境**
   - `nginx -v` → nginx 1.24.0 已装
   - `ls /root/.acme.sh/` → acme.sh 已装
   - `acme.sh --list` 发现证书条目的 `Created` / `Renew` 字段为空 → 上次签发从未真正完成
   - `wc -c /etc/nginx/ssl/qinhuansky.com.cer` → 0 字节（空文件），确属残缺

2. **首次尝试（nginx 模式）失败**
   - 命令：`acme.sh --issue --nginx -d ...`
   - 报错：`https://www.resume.qinhuansky.com/.well-known/acme-challenge/... Connection refused`
   - 根因：原 nginx 配置对 80 端口所有请求 `return 301 https://$host`，把 ACME 的 HTTP-01 验证请求重定向到了 **尚未启动的 443 端口** → 死锁（先有证书才有 443，先有 443 才能验证）

3. **改用 webroot 模式 + 豁免验证路径**
   - 在重定向 server 块里把 `/.well-known/acme-challenge` 单独放行（不走 301），其余路径照常跳转
   - 用 `--webroot /var/www/acme-webroot` 签发 → `Cert success.`

4. **安装证书**
   - `acme.sh --install-cert` 把 full chain 写入 `/etc/nginx/ssl/qinhuansky.com.cer`，key 写入 `.key`，并注册续期后 `systemctl reload nginx`

5. **启用 HTTPS server 块报错**
   - 配置里写了 `http2 on;`（nginx 1.25.1+ 才支持）→ `unknown directive "http2"`
   - 改回 `listen 443 ssl http2;`（1.24 的写法）

6. **最终验证**
   - `ss -tlnp` 确认 80/443 都在监听
   - `curl -skI https://qinhuansky.com`（--resolve 本地）返回 302→resume
   - 真实外部 `curl https://resume.qinhuansky.com` 返回 200
   - `openssl s_client` 确认证书 subject/issuer/有效期正确
   - `dig +short A` 四个域名均解析到 117.72.24.93

## 三、修改方式（改了哪些地方）

### 1. /etc/nginx/nginx.conf 的 HTTP→HTTPS 重定向块

原（验证会被重定向到 443 导致死锁）：
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name resume.qinhuansky.com qinhuansky.com www.qinhuansky.com www.resume.qinhuansky.com;
    return 301 https://$host$request_uri;
}
```
改为（acme-challenge 路径免重定向）：
```nginx
server {
    listen 80;
    listen [::]:80;
    server_name resume.qinhuansky.com qinhuansky.com www.qinhuansky.com www.resume.qinhuansky.com;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/acme-webroot;
    }
    location / {
        return 301 https://$host$request_uri;
    }
}
```

### 2. 新建 webroot 目录

```bash
mkdir -p /var/www/acme-webroot/.well-known/acme-challenge
chown -R www-data:www-data /var/www/acme-webroot
```
（该目录常驻，供每次签发/续期写入验证文件，无需删除）

### 3. 启用两个 HTTPS server 块（443 ssl http2）

- `resume.qinhuansky.com` / `www.resume.qinhuansky.com`：直接服务 `/var/www/resume-site`
- `qinhuansky.com` / `www.qinhuansky.com`：302 跳转到 `https://resume.qinhuansky.com`
- 两个块均用 `ssl_certificate /etc/nginx/ssl/qinhuansky.com.cer;` + `ssl_certificate_key /etc/nginx/ssl/qinhuansky.com.key;`
- 注意：**nginx 1.24 不支持 `http2 on;`**，必须用 `listen 443 ssl http2;`

## 四、签发 / 安装 / 重载 命令汇总

```bash
# 签发（webroot 模式，强制覆盖残缺证书加 --force）
cd /root/.acme.sh
./acme.sh --issue --webroot /var/www/acme-webroot --force \
  -d qinhuansky.com -d www.qinhuansky.com -d resume.qinhuansky.com -d www.resume.qinhuansky.com \
  --keylength ec-256

# 安装到 nginx 目录，并注册续期后重载
./acme.sh --install-cert -d qinhuansky.com \
  --key-file /etc/nginx/ssl/qinhuansky.com.key \
  --fullchain-file /etc/nginx/ssl/qinhuansky.com.cer \
  --reloadcmd "systemctl reload nginx"

# 校验并热加载
nginx -t && systemctl reload nginx
```

## 五、下次过期 / 续期如何处理

- **自动续期已就绪**：crontab 里已有 `32 2,8,14,20 * * * "/root/.acme.sh"/acme.sh --cron ...`
  - acme.sh 用 webroot 模式续期，因 `/.well-known` 已豁免重定向、webroot 目录常驻，续期不会卡死
  - 续期成功后自动执行 `--reloadcmd`（`systemctl reload nginx`）使新证书生效
- **有效期**：约 90 天（本次 2026-07-20 → 2026-10-18，下次续期约 2026-09-18，由 ARI 窗口决定）
- **日常无需手动操作**。如需手动验证续期能否成功：
  ```bash
  cd /root/.acme.sh && ./acme.sh --renew -d qinhuansky.com --force
  ```
- **到期前自查**：
  ```bash
  ./acme.sh --list            # 看 Created / Renew 时间
  echo | openssl s_client -connect 127.0.0.1:443 -servername qinhuansky.com 2>/dev/null \
    | openssl x509 -noout -dates
  ```
- **证书快到期仍不刷新**的常见原因：
  1. cron 服务未运行 → `systemctl status cron`
  2. webroot 目录被删 → 重建 `/var/www/acme-webroot/.well-known/acme-challenge`
  3. nginx 重定向改动破坏了 `/.well-known` 豁免 → 检查上面的 location 块是否还在

## 六、验证清单（排障/上线后）

```bash
nginx -t                                   # 配置语法
ss -tlnp | grep -E ':(80|443)\s'           # 端口监听
dig +short A qinhuansky.com                # DNS 应指向 117.72.24.93
curl -sI https://resume.qinhuansky.com      # 外部真实访问应 200
curl -sI http://qinhuansky.com              # 应 301 跳 HTTPS
openssl s_client -connect qinhuansky.com:443 -servername qinhuansky.com  # 证书链
```
