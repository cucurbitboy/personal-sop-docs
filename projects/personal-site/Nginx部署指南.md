---
firstRecorded: 2026-11-23
---

# qinhuansky.com Nginx 部署指南

## 前置准备

### 1. 域名 DNS 配置

在华为云域名管理中添加以下 DNS 记录：

```text
类型    主机记录    记录值
A       @          你的服务器IP
A       www        你的服务器IP
A       resume     你的服务器IP
```

### 2. 确认 DNS 生效

```bash
ping qinhuansky.com
ping www.qinhuansky.com
ping resume.qinhuansky.com
```

## 部署步骤

### 1. 上传配置文件到服务器

```bash
# 将配置文件上传到服务器
scp qinhuansky.com.conf user@your-server:/tmp/

# SSH 登录服务器
ssh user@your-server
```

### 2. 安装配置文件

```bash
# 移动配置文件到 sites-available
sudo mv /tmp/qinhuansky.com.conf /etc/nginx/sites-available/

# 创建软链接到 sites-enabled
sudo ln -s /etc/nginx/sites-available/qinhuansky.com.conf /etc/nginx/sites-enabled/

# 检查配置语法
sudo nginx -t
```

### 3. 创建简历站点目录

```bash
# 创建网站目录
sudo mkdir -p /var/www/resume-site

# 设置权限
sudo chown -R www-data:www-data /var/www/resume-site
sudo chmod -R 755 /var/www/resume-site
```

### 4. 上传简历静态文件

```bash
# 从本地上传简历文件到服务器
scp -r /path/to/your/resume/files/* user@your-server:/tmp/resume/

# 在服务器上移动文件
sudo mv /tmp/resume/* /var/www/resume-site/
sudo chown -R www-data:www-data /var/www/resume-site
```

### 5. 重启 Nginx

```bash
# 重新加载配置
sudo systemctl reload nginx

# 或重启服务
sudo systemctl restart nginx

# 检查状态
sudo systemctl status nginx
```

### 6. 测试访问

```bash
# 测试 HTTP 访问
curl -I http://resume.qinhuansky.com
curl -I http://qinhuansky.com
```

## 配置 HTTPS (推荐)

### 1. 安装 Certbot

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install certbot python3-certbot-nginx
```

### 2. 申请 SSL 证书

```bash
# 为所有域名申请证书
sudo certbot --nginx -d qinhuansky.com -d www.qinhuansky.com -d resume.qinhuansky.com

# 按提示操作：
# 1. 输入邮箱
# 2. 同意服务条款
# 3. 选择是否重定向 HTTP 到 HTTPS（推荐选择 2: Redirect）
```

### 3. 启用配置文件中的 HTTPS 部分

```bash
# 编辑配置文件，取消注释 HTTPS 部分
sudo nano /etc/nginx/sites-available/qinhuansky.com.conf

# 检查配置
sudo nginx -t

# 重新加载
sudo systemctl reload nginx
```

### 4. 测试 SSL

```bash
# 访问测试
curl -I https://resume.qinhuansky.com
curl -I https://qinhuansky.com

# SSL 检测（可选）
# 访问 https://www.ssllabs.com/ssltest/ 检测评分
```

### 5. 配置自动续期

```bash
# Certbot 会自动配置续期，检查定时任务
sudo systemctl status certbot.timer

# 手动测试续期
sudo certbot renew --dry-run
```

## 后续部署网站应用

当你准备部署实际网站应用时：

### 1. 启动你的应用

```bash
# 例如 Node.js 应用
cd /path/to/your/app
pm2 start app.js --name myapp

# 确认应用运行在 localhost:3000（或其他端口）
curl localhost:3000
```

### 2. 修改 Nginx 配置

```bash
sudo nano /etc/nginx/sites-available/qinhuansky.com.conf
```

在主站点的 `location /` 部分：
- 删除 `return 302 http://resume.qinhuansky.com;`
- 取消注释反向代理配置
- 修改 `proxy_pass` 端口（如果不是 3000）

### 3. 重新加载 Nginx

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 日志查看

```bash
# 简历站点日志
sudo tail -f /var/log/nginx/resume-site-access.log
sudo tail -f /var/log/nginx/resume-site-error.log

# 主站点日志
sudo tail -f /var/log/nginx/main-site-access.log
sudo tail -f /var/log/nginx/main-site-error.log

# Nginx 主日志
sudo tail -f /var/log/nginx/error.log
```

## 常见问题排查

### 1. 403 Forbidden

```bash
# 检查文件权限
ls -la /var/www/resume-site

# 修复权限
sudo chown -R www-data:www-data /var/www/resume-site
sudo chmod -R 755 /var/www/resume-site
```

### 2. 502 Bad Gateway（部署应用后）

```bash
# 检查应用是否运行
curl localhost:3000

# 检查防火墙
sudo ufw status

# 检查 SELinux（CentOS）
sudo getenforce
```

### 3. 域名无法访问

```bash
# 检查 DNS 解析
nslookup qinhuansky.com

# 检查防火墙端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

## 安全建议

1. **启用 HTTPS**：必须使用 SSL 证书
2. **配置防火墙**：只开放必要端口
3. **定期更新**：保持系统和软件更新
4. **备份配置**：定期备份 Nginx 配置和网站文件
5. **监控日志**：定期查看访问日志和错误日志

## 性能优化（可选）

### 启用 Gzip 压缩

编辑 `/etc/nginx/nginx.conf`，取消注释：
```nginx
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

### 配置缓存

```nginx
# 在 http 块中添加
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m max_size=1g inactive=60m;
```

## 维护命令速查

```bash
# 测试配置
sudo nginx -t

# 重新加载配置（不中断服务）
sudo systemctl reload nginx

# 重启服务
sudo systemctl restart nginx

# 查看状态
sudo systemctl status nginx

# 查看实时访问
sudo tail -f /var/log/nginx/access.log

# 查看错误日志
sudo tail -f /var/log/nginx/error.log
```
