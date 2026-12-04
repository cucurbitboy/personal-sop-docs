---
firstRecorded: 2026-11-23
---

# Ubuntu 上的 MySQL 环境

## 系统认识

## Ubuntu 24.04 LTS上安装mysql

```bash
1. 安装 MySQL 8.0

  # SSH 登录到你的 Ubuntu 服务器后执行
  sudo apt update
  sudo apt install mysql-server -y

  # 检查 MySQL 状态
  sudo systemctl status mysql

  # 设置 MySQL 开机自启
  sudo systemctl enable mysql

  2. 安全配置

  # 运行安全配置脚本
  sudo mysql_secure_installation

  # 根据提示操作：
  # - 是否启用密码验证插件？建议选 No（除非有强密码需求）
  # - 设置 root 密码（建议设置强密码，不要用 123456）
  # - 删除匿名用户？Yes
  # - 禁止 root 远程登录？No（需要远程连接）
  # - 删除测试数据库？Yes
  # - 重新加载权限表？Yes

  3. 配置远程访问

  # 编辑 MySQL 配置文件
  sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf

  # 找到 bind-address 这行，修改为：
  bind-address = 0.0.0.0

  # 保存退出（Ctrl+X, Y, Enter）

  # 重启 MySQL
  sudo systemctl restart mysql

  4. 创建数据库和用户

  # 登录 MySQL
  sudo mysql -u root -p

  # 在 MySQL 命令行中执行：
  CREATE DATABASE `spirit-fox` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

  # 创建专用用户（替换 your_password 和 your_server_ip）
  CREATE USER 'root'@'%' IDENTIFIED BY 'your_strong_password';
  GRANT ALL PRIVILEGES ON `spirit-fox`.* TO 'root'@'%';
  FLUSH PRIVILEGES;

  # 或者创建更安全的专用用户：
  CREATE USER 'spiritfox'@'%' IDENTIFIED BY 'your_strong_password';
  GRANT ALL PRIVILEGES ON `spirit-fox`.* TO 'spiritfox'@'%';
  FLUSH PRIVILEGES;

  # 退出
  EXIT;

  5. 配置防火墙

  # 检查防火墙状态
  sudo ufw status

  # 如果防火墙启用，开放 MySQL 端口（建议仅允许你的 IP）
  sudo ufw allow from your_local_ip to any port 3306

  # 或者开放给所有（不推荐，安全性低）
  sudo ufw allow 3306/tcp

  # 同时检查云服务器控制台的安全组设置，开放 3306 端口

```
