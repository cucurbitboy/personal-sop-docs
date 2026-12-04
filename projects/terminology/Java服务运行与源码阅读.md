---
firstRecorded: 2026-02-12
---

# 术语库学习记录

```bash
// 搜索历史java相关操作记录
history | grep java
# 或者
history | grep gouwua
// 查找到jar位置，进入目录启动jar
cd /data/gouwua/app
nohup java -jar gouwua-service-1.0.0-SNAPSHOT.jar &

// 查看java进程, 以下三个命令都会输出两个PID，第一个是查询进程的自匹配PID，第二个才是服务PID
1. ps -ef | grep java
2. jps
3. jps -lv
// 针对查询到的PID，查询启动服务位置
1. ls -l /proc/${PID}/cwd   // Linux会在proc目录下记录进程的详情
2. pwdx ${PID}  // 获取PID当前工作目录，实际是读取/proc详情格式化输出
3. cat /proc/${PID}/cmdline | tr '\0' ' ' // 查看当初启动这个进程的完整命令，tr '\0' ' ' 的作用是将命令行参数中的空字符替换为空格
// 通过以上方式查询到进程启动目录后可以kill 进程后再nohup 后台挂起运行
kill -15 ${PID}
nohup java -jar gouwua-service-1.0.0-SNAPSHOT.jar > output.log 2>&1 &
tail -f output.log //查看日志
// 当然如果没有找到这个进程PID可以全盘搜索
1. find / -name "gouwua-service-1.0.0-SNAPSHOT.jar" 2>/dev/null
```

PCM-customized
源码可以按下面的顺序读：

```text
controller                 相当于前端 API 路由表：地址、请求方式、入参
    ↓
service / service/impl     业务流程与校验
    ↓
domain/mapper             数据库访问接口
resources/mapper/*.xml    实际 SQL

service/feign              调用其他内部服务
service/api                登录、医院接口、短信等外部对接
domain/model / dto         数据库对象、数据传输对象
core/config                框架配置
core/handler               统一异常响应
```
