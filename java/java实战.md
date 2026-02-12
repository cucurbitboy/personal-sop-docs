# Java实战

## 环境说明

```bash
# 1. 安装java JDK 1.8
# java JDK 1.8 就是Java JDK 8，官网需要登录下载，可以在azul下载免费版本，直接用dmg下载，不要配置环境变量
https://www.azul.com/downloads/?version=java-8-lts&os=macos&package=jdk#zulu

which java
# 查看java版本
java -version
# 查看java 安装目录
/usr/libexec/java_home
# /Library/Java/JavaVirtualMachines/zulu-8.jdk/Contents/Home

# 需要在cursor>settings.json中配置java 8 的环境变量，如下：
# 按Ctrl+Shift+P打开命令面板
# 输入"Open User Settings(JSON)"
"java.configuration.runtimes": [
{
    "name": "JavaSE-1.8",
    "path": "/Library/Java/JavaVirtualMachines/zulu-8.jdk/Contents/Home"
}
]

# 2. maven 安装
# 2.1 直接用brew安装maven 3.8.4
brew install maven@3.8.4
# 查看maven 版本，brew会自动配置环境变量
mvn -version

# 1.2. 安装maven 3.8.4
# # 下载maven 3.8.4 二进制包
# wget https://downloads.apache.org/maven/maven-3/3.8.4/binaries/apache-maven-3.8.4-bin.tar.gz
# # 解压maven 3.8.4 二进制包
# tar -zxvf apache-maven-3.8.4-bin.tar.gz
# # 配置环境变量
# export MAVEN_HOME=~/apache-maven-3.8.4
# export PATH=$MAVEN_HOME/bin:$PATH
# # 查看maven 版本
# mvn -version

# 查看maven 环境变量
which mvn
# mvn -v 可以看到安装目录 maven home: /opt/homebrew/Cellar/maven/3.9.12/libexec
# 查看maven 全局配置文件 cat /opt/homebrew/Cellar/maven/3.9.12/libexec/conf/settings.xml
# 在settings.xml 主要关注 localRepository 标签，默认是 ~/.m2/repository 目录，也可以配置到其他目录，其次是 mirrors 标签，配置maven 镜像，默认是apache 镜像，也可以配置到其他镜像，比如阿里云镜像

# 在 .cursor>settings.json中配置maven 3.8.4的环境变量
{
    "java.configuration.maven.globalSettings": "/opt/homebrew/Cellar/maven/3.9.12/libexec/conf/settings.xml",
    "java.configuration.maven.userSettings": "/opt/homebrew/Cellar/maven/3.9.12/libexec/conf/settings.xml",
}
# 下载的依赖在 ~/.m2/repository 目录下
~/.m2/repository
```
