---
firstRecorded: 2026-02-12
---

# macOS 上的 Java 与 Maven 环境

## 环境说明

### java 安装/项目执行Java版本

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

# 需要在cursor>settings.json中配置java 8 的环境变量，如下：按Ctrl+Shift+P打开命令面板, 输入"Open User Settings(JSON)"
{
    "java.configuration.updateBuildConfiguration": "automatic",
    "java.configuration.maven.userSettings": "/Users/qinchuan/.m2/settings.xml",
    "java.configuration.maven.globalSettings": "/Users/qinchuan/Documents/shusuan/Backup/om-backend/.vscode/maven-global-settings.xml",
    "java.configuration.runtimes": [
        // {
        //     "name": "JavaSE-17",
        //     "path": "/Users/qinchuan/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home",
        //     "default": true
        // }
		{
		    "name": "JavaSE-1.8",
		    "path": "/Library/Java/JavaVirtualMachines/zulu-8.jdk/Contents/Home"
		}
    ]
}

```

### maven安装/配置

```json
# 1.1直接用brew安装maven 3.8.4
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

## 版本管理

### 采用jenv管理java JDK1.8和 JDK17

jenv采用hombrew安装(轻量、无需 sudo、自动管理 JAVA_HOME，且支持项目级别 .java-version 文件)。使用方法：
jenv versions          # 查看所有注册的 JDK
jenv global 17         # 全局默认 JDK 17（企业主流）
jenv global 1.8        # 切回 JDK 8
jenv local 1.8          # 当前目录专用，写入 .java-version 文件
jenv shell 17           # 仅当前会话切换

```bash
<!-- 示例： jenv versions -->
.../ai-native-zhenGrowSysytem main > jenv versions
  system
  1.8
  1.8.0.482
* 17 (set by /Users/qinchuan/.jenv/version)
  17.0
  17.0.18
  zulu64-1.8.0.482
  zulu64-17.0.18
```

本地有只有存量老项目用到的JDK8，和新项目推荐JDK17，版本号显示这么多是为了兼容别名<!--  -->

|别名									|真实指向				    |大小	|  地址 |
|:-:									|:-:					|:-:	|:-:	|
|1.8 / 1.8.0.482 / zulu64-1.8.0.482		|Zulu 8 zulu-8.jdk/		|204 MB	|  /Library/Java/JavaVirtualMachines/zulu-8.jdk/ |
|17 / 17.0 / 17.0.18 / zulu64-17.0.18	|Zulu 17 zulu-17.jdk/	|315 MB	|  /Users/qinchuan/Library/Java/JavaVirtualMachines/zulu-17.jdk/ ｜

注意：不同项目固定Java版本可以在根目录用文件.java-version，进入项目目录自动使用 Java 8，全局 Java 17 不变
注意： jenv — 控制终端里 java/mvn 命令用哪个JDK版本，对 shell 脚本、CI、命令行构建生效 - .vscode/settings.json — 只控制 VScode IDE 内部的 Java Language Server，不影响终端，所以要指定版本

### MAVEN 固定生命周期（如 clean → compile → test → package → install → deploy）

- 本地跑 → mvn clean compile
- 打上线包 → mvn clean package
- 给别人用 → mvn clean install(多模块本地联调) 或 deploy（团队发布）
实战使用：mvn clean 会清除 term-serivce/target 目录，反之mvn compile会生成target目录, 执行mvn spring-boot:run（常用于本地） 启动项目
cd om-backend
mvn clean package -DskipTests
java -jar om-application/target/om-application.jar （常用户生产环境）
kill 55558

### 编辑器编码格式：LF表示换行符是 Line Feed（即 Unix/Linux/macOS 风格 \n）。

CRLF = Windows 风格 (\r\n)
LF = Unix/macOS 风格 (\n)
Git 推荐统一用 LF（可通过 .gitattributes 设置），避免跨平台换行问题。

### IDEA快捷键

- sout：输入sout然后回车，可以生成System.out.println();
- main：输入main然后回车，可以直接生成main方法
- 集合/数组名.for：自动生成增强 for 循环代码
- fori：生成for循环
- 子类重写父类的方法：直接写父类的方法名回车
- .var：直接生成变量名(new init[].var) -> init[] inits = new init[];)
- alt+enter：快速创建函数, 先使用了类再导包：鼠标放在划线的地方，按下alt+Enter
- alt+insert：自动生成代码，toString、getter、setter等方法
- ctrl+delete：删除光标所在至单词结尾处的所有字符
- ctrl+shift+f：在全局文件中查找字符串
- ctrl+shift+r：在全局中替换字符串
- crtl+b：查看所调用方法的实现（ctrl再鼠标左键点击相应的方法名效果也一样）
