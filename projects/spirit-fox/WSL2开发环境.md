---
firstRecorded: 2026-11-23
---

# Spirit Fox 的 WSL2 开发环境

```bash

// WSL2:  administrator/admin123
// wsl -d Ubuntu // 进入Linux，初始目录：/mnt/c/Users/Administrator挂载到window
// （简单理解：/mnt/c 是 Windows 的 C 盘在 Ubuntu 里的"映射"，两个系统共用同一块硬盘，只是文件系统层不同。）

sudo mysql
mysql -u root -p123456 spirit-fox

SHOW DATABASES;
USE spirit-fox;
SHOW TABLES;

// 1. 重启window后
// 1.1 wsl -d Ubuntu
// 1.2 sudo service mysql start
// 1.3 sudo service mysql start



// 2.  核心问题： WSL2 运行在 Hyper-V 虚拟机内，Ubuntu 分配的是虚拟 NAT 网络，和你的物理局域网不在同一网段。外网设备无法直接路由到 WSL2 的 IP
# 把 Windows 3306 收到的流量转发给 WSL2 的 MySQL
netsh interface portproxy add v4tov4 listenport=3306 listenaddress=0.0.0.0 connectport=3306 connectaddress=127.0.0.1

# 允许 Windows 防火墙通行
netsh advfirewall firewall add rule name="MySQL WSL2" dir=in action=allow protocol=TCP localport=3306

```
