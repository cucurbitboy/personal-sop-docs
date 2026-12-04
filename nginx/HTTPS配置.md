---
firstRecorded: 2026-11-23
---

# Nginx HTTPS 配置完整指南

## 完整的 HTTPS 配置

```nginx
# HTTP 自动跳转到 HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name qinhuansky.com www.qinhuansky.com;
    
    # 将所有 HTTP 请求重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

# HTTPS 主配置
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name qinhuansky.com www.qinhuansky.com;

    # SSL 证书配置
    ssl_certificate /etc/nginx/ssl/qinhuansky.com.cer;
    ssl_certificate_key /etc/nginx/ssl/qinhuansky.com.key;

    # SSL 协议和加密套件
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE:ECDH:AES:HIGH:!NULL:!aNULL:!MD5:!ADH:!RC4;
    ssl_prefer_server_ciphers on;

    # SSL 会话缓存
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # HSTS（强制客户端使用 HTTPS）
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # 其他安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # 网站根目录和首页
    root /var/www/qinhuansky.com;
    index index.html index.htm index.php;

    # 日志文件
    access_log /var/log/nginx/qinhuansky.com_access.log;
    error_log /var/log/nginx/qinhuansky.com_error.log;

    # 处理静态文件
    location / {
        try_files $uri $uri/ =404;
    }

    # 如果使用 PHP
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # 禁止访问隐藏文件
    location ~ /\. {
        deny all;
    }
}
```

## 部署步骤

### 1. 确保证书文件已上传

```bash
# 检查证书文件是否存在
ls -lh /etc/nginx/ssl/qinhuansky.com.*

# 检查证书有效期
openssl x509 -in /etc/nginx/ssl/qinhuansky.com.cer -noout -dates

# 验证证书和私钥是否匹配
openssl x509 -noout -modulus -in /etc/nginx/ssl/qinhuansky.com.cer | openssl md5
openssl rsa -noout -modulus -in /etc/nginx/ssl/qinhuansky.com.key | openssl md5
# 两个 MD5 值应该相同
```

### 2. 测试配置文件语法

```bash
# 测试 Nginx 配置是否有语法错误
sudo nginx -t

# 如果提示 "syntax is ok" 和 "test is successful" 则表示配置正确
```

### 3. 重启 Nginx 服务

```bash
# 平滑重启（推荐）
sudo nginx -s reload

# 或者完全重启
sudo systemctl restart nginx

# 检查 Nginx 状态
sudo systemctl status nginx
```

### 4. 验证 HTTPS 是否生效

```bash
# 测试 HTTPS 连接
curl -I https://qinhuansky.com

# 测试 HTTP 重定向
curl -I http://qinhuansky.com

# 检查 SSL 证书信息
openssl s_client -connect qinhuansky.com:443 -servername qinhuansky.com
```

## 常见问题排查

### 问题 1: 证书权限错误

```bash
# 确保证书文件有正确的权限
sudo chmod 644 /etc/nginx/ssl/qinhuansky.com.cer
sudo chmod 600 /etc/nginx/ssl/qinhuansky.com.key
sudo chown root:root /etc/nginx/ssl/qinhuansky.com.*
```

### 问题 2: 端口被占用

```bash
# 检查 443 端口是否被占用
sudo netstat -tlnp | grep :443
sudo lsof -i :443

# 检查 80 端口是否被占用
sudo netstat -tlnp | grep :80
```

### 问题 3: 防火墙未开放端口

```bash
# Ubuntu/Debian (ufw)
sudo ufw allow 443/tcp
sudo ufw allow 80/tcp
sudo ufw reload

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
```

### 问题 4: SELinux 阻止访问证书文件（CentOS/RHEL）

```bash
# 临时关闭 SELinux
sudo setenforce 0

# 或者设置正确的 SELinux 上下文
sudo chcon -t httpd_config_t /etc/nginx/ssl/qinhuansky.com.cer
sudo chcon -t httpd_config_t /etc/nginx/ssl/qinhuansky.com.key
```

## 性能优化建议

### 启用 OCSP Stapling（推荐）

```nginx
ssl_stapling on;
ssl_stapling_verify on;
ssl_trusted_certificate /etc/nginx/ssl/chain.pem;  # 证书链文件
resolver 8.8.8.8 8.8.4.4 valid=300s;
resolver_timeout 5s;
```

### 启用 SSL 会话票据

```nginx
ssl_session_tickets on;
ssl_session_ticket_key /etc/nginx/ssl/ticket.key;
```

## 安全评级测试

部署完成后，可以使用以下工具测试 SSL 安全等级：

- **SSL Labs**: https://www.ssllabs.com/ssltest/
- **目标评级**: A 或 A+

## 证书续期提醒

如果使用 Let's Encrypt 免费证书：

```bash
# 自动续期（需要先安装 certbot）
sudo certbot renew --dry-run

# 设置自动续期 cron 任务
sudo crontab -e
# 添加以下行（每天凌晨 2 点检查）
0 2 * * * /usr/bin/certbot renew --quiet --post-hook "nginx -s reload"
```

## 完整配置文件示例位置

将上述配置保存到：
- `/etc/nginx/sites-available/qinhuansky.com.conf`
- 然后创建软链接到 sites-enabled：
  ```bash
  sudo ln -s /etc/nginx/sites-available/qinhuansky.com.conf /etc/nginx/sites-enabled/
  ```
