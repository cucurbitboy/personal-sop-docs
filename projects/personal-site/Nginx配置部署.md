---
firstRecorded: 2026-11-23
---

# Nginx 配置部署说明

## 📦 上传文件

将 `qinhuansky.com.conf` 上传到服务器：

```bash
# 方式 1: 使用 scp
scp qinhuansky.com.conf user@your-server:/tmp/

# 方式 2: 使用 rsync
rsync -avz qinhuansky.com.conf user@your-server:/tmp/
```

## 🚀 服务器端部署步骤

### 1. 移动配置文件到正确位置

```bash
# 登录服务器后
sudo mv /tmp/qinhuansky.com.conf /etc/nginx/sites-available/

# 创建软链接启用站点
sudo ln -s /etc/nginx/sites-available/qinhuansky.com.conf /etc/nginx/sites-enabled/

# 如果有默认配置，可以删除或禁用
# sudo rm /etc/nginx/sites-enabled/default
```

### 2. 确认需要修改的配置项

在配置文件中，根据实际情况修改：

- **网站根目录**: `root /var/www/qinhuansky.com;`
- **PHP 版本**: 如果使用 PHP，修改 `php8.1-fpm.sock` 为实际版本
- **证书路径**: 确认证书文件在 `/etc/nginx/ssl/` 目录

### 3. 测试配置

```bash
# 测试 Nginx 配置语法
sudo nginx -t

# 应该看到：
# nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
# nginx: configuration file /etc/nginx/nginx.conf test is successful
```

### 4. 重启 Nginx

```bash
# 平滑重启（推荐）
sudo nginx -s reload

# 或者完全重启
sudo systemctl restart nginx

# 检查状态
sudo systemctl status nginx
```

### 5. 验证部署

```bash
# 测试 HTTPS
curl -I https://qinhuansky.com

# 测试 HTTP 重定向
curl -I http://qinhuansky.com

# 应该看到 301 重定向到 https://
```

## ⚠️ 部署前检查清单

- [ ] SSL 证书文件已上传到 `/etc/nginx/ssl/`
- [ ] 证书权限正确（.cer 644, .key 600）
- [ ] 网站文件已上传到 root 指定的目录
- [ ] 防火墙已开放 80 和 443 端口
- [ ] DNS 已正确解析到服务器 IP

## 🔧 常见问题

### 证书路径不对？

编辑配置文件修改证书路径：
```bash
sudo nano /etc/nginx/sites-available/qinhuansky.com.conf
```

### 网站根目录不存在？

```bash
sudo mkdir -p /var/www/qinhuansky.com
sudo chown -R www-data:www-data /var/www/qinhuansky.com
```

### 端口被占用？

```bash
sudo netstat -tlnp | grep :443
sudo lsof -i :443
```
