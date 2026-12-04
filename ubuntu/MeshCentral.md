---
firstRecorded: 2026-11-23
---

# MeshCentral 部署记录

```bash
// 创建目录并安装 MeshCentral
mkdir -p /var/www/mesh && cd /var/www/mesh
npm init -y
npm install meshcentral

// 首次启动与初始化配置, 启动的444端口，需要在京东云安全组里开启TCP端口
node node_modules/meshcentral
// 通过curl 判断服务正常  curl http://127.0.0.1:444

// Linux查看当前操作系统
cat /etc/os-release



1. MeshCentral 配置 — /var/www/mesh/meshcentral-data/config.json
  - cert 由 _cert: "myserver.mydomain.com"（注释态）改为 cert: "mesh.qinhuansky.com"，告知 MeshCentral 其公网主机名。
  - 进程已用 setsid 持久化重启，现以 mesh.qinhuansky.com:444 运行（自签名证书，由 nginx 对外 terminate TLS）。

  2. nginx 反向代理 — 新建 /etc/nginx/conf.d/meshcentral.conf（未改动主配置/简历站）
  - map $http_upgrade $connection_upgrade：WebSocket 升级变量。
  - 80 端口块：mesh.qinhuansky.com 的 /.well-known/acme-challenge/ 指向 /var/www/acme-webroot，其余 301 跳 HTTPS（供 acme.sh 校验）。
  - 443 端口块：server_name mesh.qinhuansky.com → proxy_pass https://127.0.0.1:444，含 WebSocket 升级头、proxy_ssl_verify off、X-Forwarded-* 头、client_max_body_size 0。
  - nginx -t 校验通过并已 reload。

 # 重签证书，把 mesh.qinhuansky.com 加入 SAN，并写入续期自动拷贝+reload
  /root/.acme.sh/acme.sh --issue --webroot /var/www/acme-webroot \
    -d qinhuansky.com -d www.qinhuansky.com -d resume.qinhuansky.com \
    -d www.resume.qinhuansky.com -d mesh.qinhuansky.com --keylength ec-256 \
    --reloadcmd "cp /root/.acme.sh/qinhuansky.com_ecc/fullchain.cer /etc/nginx/ssl/qinhuansky.com.cer && cp /root/.acme.sh/qinhuansky.com_ecc/qinhuansky.com.key /etc/nginx/ssl/qinhuansky.com.key && nginx -s reload"

// 最终验证

  - dig +short mesh.qinhuansky.com → 应返回 117.72.24.93
  - curl -skI https://mesh.qinhuansky.com → 200
  - 浏览器访问 https://mesh.qinhuansky.com → MeshCentral 登录页（证书受信任、无端口、无告警）
```

- cat <<EOF ... EOF ：这是 Shell 的“Here Document”语法，cat 读取标准输入（虚拟文档）
- tee：这是一个用于读取标准输入并写入标准输出和文件的命令
- echo "内容" | sudo cat > 文件， 相比tee可以加权限： sudo tee /usr/a.txt
