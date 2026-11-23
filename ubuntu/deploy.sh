#!/bin/bash

# qinhuansky.com Nginx 部署脚本
# 使用方法: chmod +x deploy.sh && ./deploy.sh

set -e  # 遇到错误立即退出

echo "=========================================="
echo "qinhuansky.com Nginx 部署脚本"
echo "=========================================="
echo ""

# 1. 备份现有配置
if [ -f /etc/nginx/nginx.conf ]; then
    echo "[1/6] 备份现有 nginx.conf..."
    sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup.$(date +%Y%m%d_%H%M%S)
    echo "✓ 备份完成"
else
    echo "[1/6] 未找到现有配置，跳过备份"
fi

# 2. 复制新配置文件
echo "[2/6] 复制新的 nginx.conf..."
sudo cp nginx.conf /etc/nginx/nginx.conf
echo "✓ 配置文件已复制"

# 3. 测试配置语法
echo "[3/6] 测试 Nginx 配置语法..."
if sudo nginx -t; then
    echo "✓ 配置语法正确"
else
    echo "✗ 配置语法错误，恢复备份..."
    sudo cp /etc/nginx/nginx.conf.backup.* /etc/nginx/nginx.conf 2>/dev/null || true
    exit 1
fi

# 4. 创建网站目录
echo "[4/6] 创建网站目录..."
sudo mkdir -p /var/www/resume-site
sudo chown -R www-data:www-data /var/www/resume-site
sudo chmod -R 755 /var/www/resume-site
echo "✓ 目录已创建: /var/www/resume-site"

# 5. 创建测试页面（如果目录为空）
if [ ! -f /var/www/resume-site/index.html ]; then
    echo "[5/6] 创建测试页面..."
    sudo tee /var/www/resume-site/index.html > /dev/null <<EOF
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>简历 - qinhuansky</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            max-width: 800px;
            margin: 100px auto;
            padding: 20px;
            text-align: center;
        }
        h1 { color: #333; }
        p { color: #666; line-height: 1.6; }
        .status {
            display: inline-block;
            background: #4CAF50;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <h1>🎉 Nginx 部署成功！</h1>
    <div class="status">✓ 站点运行正常</div>
    <p>请替换此测试页面为你的简历内容</p>
    <p>路径: <code>/var/www/resume-site/index.html</code></p>
</body>
</html>
EOF
    sudo chown www-data:www-data /var/www/resume-site/index.html
    echo "✓ 测试页面已创建"
else
    echo "[5/6] 网站文件已存在，跳过"
fi

# 6. 重新加载 Nginx
echo "[6/6] 重新加载 Nginx..."
sudo systemctl reload nginx
echo "✓ Nginx 已重新加载"

echo ""
echo "=========================================="
echo "✓ 部署完成！"
echo "=========================================="
echo ""
echo "访问测试:"
echo "  http://resume.qinhuansky.com"
echo "  http://qinhuansky.com (重定向到简历站点)"
echo ""
echo "下一步:"
echo "  1. 上传你的简历文件到 /var/www/resume-site/"
echo "  2. 配置 SSL: sudo certbot --nginx -d qinhuansky.com -d www.qinhuansky.com -d resume.qinhuansky.com"
echo ""
echo "查看日志:"
echo "  sudo tail -f /var/log/nginx/resume-site-access.log"
echo "  sudo tail -f /var/log/nginx/error.log"
echo ""
