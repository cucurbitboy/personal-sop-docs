---
firstRecorded: 2026-11-23
---

# 包（package）与 import

## 1. 这个知识点是什么

- **包（package）** 是 Java 的命名空间：给类分组，避免同名冲突，同时起到访问控制作用。
- **import** 是告诉编译器"我下面要用的 `Cat` 是哪个包里的"，只影响源码书写，不是"加载"。
- 一个类的**全限定名（FQCN）** = 包名 + 类名，例如 `com.imooc.animal.Cat`。运行期 JVM 靠它定位类。

## 2. Demo 想表达什么

`封装/src/com/imooc/` 下有两个同名类：

- `com.imooc.animal.Cat`：教学用的宠物猫类
- `com.imooc.mechanics.Cat`：机器猫类，构造里打印"我是机器猫~~"

`com.imooc.test.Test` 里通过：

```java
import com.imooc.animal.Cat;
```

显式把"宠物猫"引进来；要是改成 `com.imooc.mechanics.Cat`，同一段 `new Cat()` 就会跑出机器猫的逻辑。这正是包机制存在的意义——**同名类可以共存，按路径区分**。

## 3. 核心代码解析

### 3.1 关键代码

```java
// 宠物猫
package com.imooc.animal;
public class Cat { ... }

// 机器猫
package com.imooc.mechanics;
public class Cat {
    public Cat() { System.out.println("我是机器猫~~"); }
}

// 测试入口
package com.imooc.test;
import com.imooc.animal.Cat;   // 明确选用宠物猫

public class Test {
    public static void main(String[] args) {
        Cat one = new Cat();    // 这里的 Cat 就是 com.imooc.animal.Cat
        one.run("花花");
    }
}
```

### 3.2 代码说明

- `package` 必须写在 `.java` 文件**首行**（注释之后），每个文件只能声明一个包。
- `import com.imooc.animal.Cat;` 表示"本文件中未加前缀的 `Cat` 都指这个"。
- `import com.imooc.animal.*;` 会把包下所有**直接类**导入，但不会递归导入子包——`.*` 不等于 `..*`。
- 如果两个包都想用，不能同时 `import`，只能其中一个写全限定：
  ```java
  import com.imooc.animal.Cat;
  ...
  Cat pet = new Cat();
  com.imooc.mechanics.Cat robot = new com.imooc.mechanics.Cat();
  ```
- `java.lang.*` 是**隐式导入**的，所以 `String`、`System`、`Integer` 用起来不需要 `import`。

## 4. 相关 API / 语法 / 常用写法

- `package 公司域名倒写.业务.子模块;` 是业界惯例，例如 `com.alibaba.fastjson2`。
- `import 类名;`：最常用。
- `import 包名.*;`：简单项目可以用，大项目普遍要求明确导入，减少歧义。
- `import static java.lang.Math.*;`：静态导入，配合 `sqrt(2)`、`PI` 更简洁，但容易读不懂调用来自哪里，慎用。
- `module-info.java`（JDK 9 模块系统）：更严格的"包可见性"控制，企业项目里尚未普及，了解即可。

## 5. 生产场景怎么用

- **分层包划分**：
```text
  com.company.order
    ├── controller
    ├── service
    ├── mapper
    ├── entity
    ├── dto
    └── config
  ```
- **复用开源类库**：`org.springframework.*`、`com.fasterxml.jackson.*`、`io.lettuce.*` 全是靠包名区分来源与版本。
- **避免名字撞车**：项目里有自己的 `Logger`、又想用 `org.slf4j.Logger`，用全限定或改 `import` 即可解决。
- **测试包对照**：通常 `src/main/java/com/foo/Service.java` 对应 `src/test/java/com/foo/ServiceTest.java`，包名必须一致，才能访问默认/protected 成员。

## 6. 容易踩的坑

- 文件所在**目录结构必须和 `package` 路径一致**：`package com.imooc.animal;` 必须放在 `com/imooc/animal/` 目录下，否则编译报错。
- `import` 之后新增了**同名类**会歧义：
  ```java
  import java.util.Date;
  import java.sql.Date; // ❌ 冲突
  ```
  只能保留一个 `import`，另一个写全限定。
- `import com.foo.*;` 里不包含子包 `com.foo.bar`，初学者常以为"星号全覆盖"其实不是。
- 企业大仓里忌用 `import xxx.*;`，代码 review 时基本会被要求展开——既为可读性，也为避免以后新增同名类时大面积踩雷。
- **默认包（不写 `package`）** 无法被其他包 import，只适合写个 Hello World。真实项目永远要显式声明包。

## 7. 这个 Demo 可以怎么补强

- 故意把 `Test.java` 的 `import` 改成 `com.imooc.mechanics.Cat`，跑出不同结果，直观感受"包决定了你用的是哪个类"。
- 同时 `import` 两个 Cat，演示全限定名写法。
- 加一段 `import static java.lang.Math.PI;` 的示例，让学习者理解"静态导入"。
- 在父子包上各放一个类，演示 `*` 只覆盖本层、不递归子包。

## 8. 一句话总结

`package` 给类分门别类，`import` 让你少写几个点；两者结合让同名类和谐共处，是大型 Java 项目管理复杂度的起点。
