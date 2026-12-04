---
firstRecorded: 2026-11-23
---

# WSL2 + Ubuntu + MySQL 完整安装配置指南

> 平台：Windows 10 / Windows Server  
> 日期：2026-06-29  
> 目标：在 WSL2 中安装 Ubuntu 并配置 MySQL 8.4，初始化 `spirit-fox` 数据库

---

## 目录

1. [环境检查与准备](#1-环境检查与准备)
2. [启用 WSL2](#2-启用-wsl2)
3. [安装 Ubuntu](#3-安装-ubuntu)
4. [安装 MySQL](#4-安装-mysql)
5. [配置 MySQL](#5-配置-mysql)
6. [初始化数据库](#6-初始化数据库)
7. [常见问题与解决](#7-常见问题与解决)

---

## 1. 环境检查与准备

### 1.1 检查系统版本

```powershell
winver
# 要求：Windows 10 version 1903 及以上，或 Windows 11
```

### 1.2 检查虚拟化状态

```powershell
systeminfo | findstr /i "hyper"
# 或使用 Windows 任务管理器 -> 性能 -> CPU，查看"虚拟化"是否已启用
```

### 1.3 检查 WSL 和虚拟化功能是否已启用

```powershell
# 检查 WSL 是否启用
dism.exe /online /get-features | findstr "Microsoft-Windows-Subsystem-Linux"

# 检查虚拟机平台是否启用
dism.exe /online /get-features | findstr "VirtualMachinePlatform"
```

---

## 2. 启用 WSL2

### 2.1 一键启用所有必要功能（管理员 PowerShell）

```powershell
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
```

### 2.2 启用 Hyper-V（Windows 10/11 专业版/企业版）

```powershell
dism.exe /online /enable-feature /featurename:Microsoft-Hyper-V-All /all /norestart
```

> **提示**：Home 版不支持 Hyper-V，但 WSL2 只需要"虚拟机平台"即可运行。  
> 若 WSL2 报错 `The virtual machine could not be started because WSL is not installed`，通常是因为 Hyper-V 未完全安装或 BIOS 中 VT-x 未开启。

### 2.3 重启电脑

```powershell
Restart-Computer
```

### 2.4 设置 WSL 默认版本为 WSL2

```powershell
wsl --set-default-version 2
```

---

## 3. 安装 Ubuntu

### 3.1 在线安装 Ubuntu

```powershell
wsl --install -d Ubuntu
```

### 3.2 若在线安装失败（下载慢/超时），使用离线包安装

```powershell
# 1. 从 Microsoft Store 或官网下载 Ubuntu离线包（.appx）
# 2. 导入已下载的离线包
Add-AppxPackage .\Ubuntu_2404.6.7.0_x64.appx

# 或使用以下命令添加已下载的 WSL 发行版
wsl --import Ubuntu C:\WSL\Ubuntu C:\path\to\ubuntu-24.04.tar
```

### 3.3 验证 WSL 状态

```powershell
wsl --list --verbose
```

正常输出：
```text
NAME                   STATE           VERSION
* Ubuntu               Running         2
```

### 3.4 第一次启动 Ubuntu

```powershell
wsl -d Ubuntu
```

首次运行会要求创建 Linux 用户和密码。

---

## 4. 安装 MySQL

### 4.1 更新 apt 包列表

```bash
sudo apt update
```

> **遇到问题**：apt 下载极慢（16MB 卡住）。  
> **解决**：切换国内镜像源（见 4.2）

### 4.2 切换 apt 源（国内镜像）

```bash
# 备份原 sources.list
sudo cp /etc/apt/sources.list /etc/apt/sources.list.bak

# 写入阿里云镜像源（Ubuntu 24.04 / Noble）
sudo cat > /etc/apt/sources.list << 'EOF'
deb https://mirrors.aliyun.com/ubuntu/ noble main restricted universe multiverse
deb https://mirrors.aliyun.com/ubuntu/ noble-updates main restricted universe multiverse
deb https://mirrors.aliyun.com/ubuntu/ noble-backports main restricted universe multiverse
deb https://mirrors.aliyun.com/ubuntu/ noble-security main restricted universe multiverse
EOF

sudo apt update
```

> **注意**：若使用 Ubuntu 24.10（Resolute），不要混用 noble 源，会导致依赖冲突。  
> 建议使用与系统版本匹配的官方源或国内镜像。

### 4.3 安装 MySQL Server

```bash
sudo apt install mysql-server
```

安装过程中会提示确认，继续输入 `Y`。

### 4.4 启动 MySQL 服务

```bash
# 检查服务状态
sudo systemctl status mysql

# 启动（WSL 中 systemctl 可能不完全支持，用以下方式）
sudo service mysql start

# 或直接启动
sudo mysqld_safe &
```

### 4.5 验证 MySQL 运行状态

```bash
sudo service mysql status
# 或
sudo mysql -e "SELECT 1;"
```

正常输出：`It works.` 或显示连接信息。

---

## 5. 配置 MySQL

### 5.1 设置 root 密码为 123456

**Step 1**：以 Linux root 身份免密进入 MySQL

```bash
sudo mysql
```

**Step 2**：在 MySQL 交互界面中执行（每条命令以 `;` 结尾）：

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY '123456';
ALTER USER 'root'@'%' IDENTIFIED WITH caching_sha2_password BY '123456';
FLUSH PRIVILEGES;
EXIT;
```

> **说明**：  
> - MySQL 8.4 默认认证插件为 `caching_sha2_password`（不是 `mysql_native_password`，后者在 8.4 中已不加载）  
> - `root@localhost` 原来使用 `auth_socket` 插件，只认 Linux 系统 root 身份，不认密码  
> - 必须显式指定 `WITH caching_sha2_password` 才能切换认证方式

### 5.2 允许远程连接

```sql
ALTER USER 'root'@'%' IDENTIFIED WITH caching_sha2_password BY '123456';
FLUSH PRIVILEGES;
```

### 5.3 修改 bind-address（允许外部访问）

```bash
# 查看当前配置
sudo mysql -u root -p123456 -e "SHOW VARIABLES LIKE 'bind_address';"

# 编辑 MySQL 配置
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

找到 `bind-address = 127.0.0.1`，改为：

```ini
bind-address = 0.0.0.0
```

重启 MySQL：

```bash
sudo service mysql restart
```

### 5.4 验证端口监听

```powershell
netstat -ano | findstr "3306"
# 或
Get-NetTCPConnection -LocalPort 3306
```

正常输出应显示 `0.0.0.0:3306` 或 `:::3306` 监听中。

### 5.5 登录测试

```bash
# WSL2 Ubuntu 内
mysql -u root -p123456 spirit-fox

# Windows CMD/PowerShell（需通过 WSL 调用）
wsl -d Ubuntu -- mysql -u root -p123456 spirit-fox
```

---

## 6. 初始化数据库

### 6.1 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS `spirit-fox` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

### 6.2 导入 SQL 文件

SQL 文件位于 Windows 宿主机：`C:\Users\Administrator\Desktop\spirit-fox.sql`

**方法一：在 WSL 中通过 /mnt/c 路径直接导入**

```bash
# 在 Windows CMD 中执行（WSL 重定向）
cmd /c "wsl -d Ubuntu -u root -- mysql < C:\Users\Administrator\spirit-fox.sql"

# 或使用 WSL 路径
wsl -d Ubuntu -u root -- mysql < /mnt/c/Users/Administrator/spirit-fox.sql
```

**方法二：通过 PowerShell 管道（解决重定向兼容问题）**

```powershell
# 在 Windows PowerShell 中执行
Get-Content 'C:\Users\Administrator\Desktop\spirit-fox.sql' | wsl -d Ubuntu -u root -- mysql spirit-fox
```

**方法三：通过 WSL 网络路径（\\wsl$\）**

```cmd
wsl -d Ubuntu -u root -- mysql < \\wsl$\Ubuntu\tmp\spirit-fox.sql
```

> **关键问题**：PowerShell 的 `|` 管道和 WSL 的 `<` 重定向存在兼容性问题，可能报错：`The '>' operator is not supported for redirection.`  
> **解决**：使用 `cmd /c` 包装命令，或通过 WSL 内部路径操作。

### 6.3 导入示例（带 USE 语句的完整流程）

```bash
# Step 1: 创建数据库
wsl -d Ubuntu -u root -- mysql -e "CREATE DATABASE IF NOT EXISTS \`spirit-fox\` CHARACTER SET utf8mb4;"

# Step 2: 在 SQL 文件头部拼接 USE 语句
wsl -d Ubuntu -- bash -c "cp /mnt/c/Users/Administrator/Desktop/spirit-fox.sql /tmp/spirit-fox.sql && sed -i '1s/^/USE \`spirit-fox\`;\n/' /tmp/spirit-fox.sql"

# Step 3: 导入
cmd /c "wsl -d Ubuntu -u root -- mysql < \\wsl$\Ubuntu\tmp\spirit-fox.sql && echo IMPORT_DONE"
```

### 6.4 验证导入结果

```sql
USE spirit-fox;
SHOW TABLES;
SELECT COUNT(*) AS total_tables FROM information_schema.tables WHERE table_schema = 'spirit-fox';
```

---

## 7. 常见问题与解决

### Q1: WSL2 报错 "The virtual machine could not be started because WSL is not installed"

**原因**：Hyper-V 未安装，或 BIOS 中 VT-x/AMD-V 未开启。

**解决**：
1. 确认已在 BIOS 中启用 VT-x（Intel）或 AMD-V（AMD）虚拟化选项
2. 确认已安装 Hyper-V（Windows 专业版）
3. 确认已启用"虚拟机平台"Windows 功能

### Q2: apt update 下载极慢或卡住

**原因**：默认源服务器在国外，下载速度慢。

**解决**：切换至国内镜像（阿里云、腾讯云等）

### Q3: apt 源切换后 sources.list 被清空或格式错误

**原因**：Ubuntu 24.04+ 使用 deb822 格式，`sources.list` 可能被清空。

**解决**：手动写入正确格式的源地址（见 4.2）

### Q4: 混用不同 Ubuntu 版本的 apt 源导致依赖冲突

**原因**：如 Ubuntu 24.10（Resolute）混用 Ubuntu 24.04（Noble）源。

**解决**：使用与当前系统版本匹配的源，可通过 `lsb_release -a` 确认版本。

### Q5: MySQL root 用户 ERROR 1698 (28000): Access denied

**原因**：root 用户使用 `auth_socket` 认证插件，不认密码。

**解决**：
```sql
-- 免密进入 MySQL
sudo mysql

-- 切换认证插件并设置密码
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY '123456';
ALTER USER 'root'@'%' IDENTIFIED WITH caching_sha2_password BY '123456';
FLUSH PRIVILEGES;
```

### Q6: mysql_native_password 插件不加载

**原因**：MySQL 8.4 默认不加载 `mysql_native_password` 插件。

**解决**：使用默认的 `caching_sha2_password` 认证插件。

### Q7: SQL 文件无 CREATE DATABASE 语句，导入时报错

**原因**：部分 SQL 文件（如 Navicat 导出）不包含建库语句。

**解决**：
1. 先手动创建数据库
2. 在 SQL 文件头部添加 `USE \`database-name\`;`
3. 再执行导入

### Q8: PowerShell 管道与 WSL 重定向不兼容

**原因**：PowerShell 和 cmd 对 `<` 重定向处理不同。

**解决**：
- 方法一：用 `cmd /c` 包装命令
- 方法二：先 `cp` 到 WSL 内部路径（`/tmp/`），再导入
- 方法三：通过 `\\wsl$\` 网络路径访问

### Q9: 数据库名带连字符 `-` 导致 SQL 语法报错

**原因**：MySQL 中连字符 `-` 会被解析为减法运算符。

**解决**：用反引号 `` ` `` 将库名/表名包裹，如 `` `spirit-fox` ``

---

## 附录：常用命令速查

### MySQL 管理

```bash
# 进入 MySQL
sudo mysql

# 带密码登录
mysql -u root -p123456

# 查看所有数据库
SHOW DATABASES;

# 使用数据库
USE spirit-fox;

# 查看所有表
SHOW TABLES;

# 查看表结构
DESC table_name;

# 导出数据库
mysqldump -u root -p123456 spirit-fox > spirit-fox.sql

# 导出指定表
mysqldump -u root -p123456 spirit-fox blade_user > blade_user.sql
```

### WSL 管理

```powershell
# 查看 WSL 列表
wsl --list --verbose

# 关闭 WSL
wsl --shutdown

# 重启特定发行版
wsl -t Ubuntu

# 导出 WSL
wsl --export Ubuntu C:\WSL\Ubuntu_backup.tar

# 导入 WSL
wsl --import Ubuntu C:\WSL\Ubuntu C:\WSL\Ubuntu_backup.tar
```

### MySQL 服务管理

```bash
# 启动
sudo service mysql start

# 停止
sudo service mysql stop

# 重启
sudo service mysql restart

# 查看状态
sudo service mysql status
```
