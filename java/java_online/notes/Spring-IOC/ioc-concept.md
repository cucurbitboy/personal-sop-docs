---
firstRecorded: 2026-11-23
---

# Spring 与 IOC 概念入门

## 1. 这个知识点是什么

- **Spring**：Java 生态最主流的企业级开发框架，定位是"轻量级、非侵入式的应用基础设施"。Spring 框架本体提供 IOC 容器和 AOP 能力，加上 Spring MVC、Spring Data、Spring Security、Spring Boot、Spring Cloud 等子项目，形成完整的开发生态。
- **IOC（Inversion of Control，控制反转）**：把"创建对象、组装依赖"的控制权从程序员手里反转给容器。代码不再 `new`，由 Spring 根据配置帮你 `new` 并装配好。
- **DI（Dependency Injection，依赖注入）**：IOC 的具体实现手段——容器通过构造方法、setter 或字段反射，把依赖塞到对象里。
- 一句话：**IOC 解决"对象从哪来"，DI 解决"对象的依赖怎么配齐"**。

## 2. Demo 想表达什么

`s01` 通过对比两份 main：

- `Application.java`：传统手工 `new Apple()` + `new Child(...)`，自己管对象关系。
- `SpringApplication.java`：从 `ClassPathXmlApplicationContext` 拿 Bean，把"创建 + 装配"交给容器。

教学目标：让初学者直观感受到"之前我自己 new，现在容器替我 new"——这个差别就是 IOC。

## 3. 核心代码解析

### 3.1 传统写法（手工 new）

```java
public class Application {
    public static void main(String[] args) {
        Apple apple1 = new Apple("红富士", "红色", "欧洲");
        Apple apple3 = new Apple("金帅", "黄色", "中国");
        Child lily = new Child("莉莉", apple3);   // 程序员决定 lily 吃哪个苹果
        Child luna = new Child("露娜", apple1);
        lily.eat();
        luna.eat();
    }
}
```

### 3.2 Spring IOC 写法

```java
public class SpringApplication {
    public static void main(String[] args) {
        // 启动容器，按 XML 配置实例化所有 Bean
        ApplicationContext context =
            new ClassPathXmlApplicationContext("classpath:applicationContext.xml");
        // 从容器里"取"对象，而不是 new
        Child lily = context.getBean("lily", Child.class);
        lily.eat();
    }
}
```

```xml
<bean id="softApple" class="com.imooc.spring.ioc.entity.Apple">
    <property name="title" value="金帅"/>
    <property name="origin" value="中国"/>
    <property name="color" value="黄色"/>
</bean>

<bean id="lily" class="com.imooc.spring.ioc.entity.Child">
    <property name="name" value="莉莉"/>
    <property name="apple" ref="softApple"/>   <!-- 注入 Apple 引用 -->
</bean>
```

### 3.3 代码说明

- 启动时，Spring 扫描 XML，按 `<bean>` 配置 `new Apple()`、`new Child()`，并反射调用 setter 把属性塞进去。
- `context.getBean("lily", Child.class)` 取到的就是已经装配好的 `Child` 对象——它的 `apple` 字段已经被注入。
- 程序员不再关心"先创建 Apple 还是先创建 Child"，由容器按依赖顺序处理。
- **控制反转的"反转"**：从前是 `Child` 主动 new Apple，现在是容器把 Apple 推给 Child。

## 4. 相关 API / 语法 / 常用写法

- `ApplicationContext`：IOC 容器顶层接口，常用实现：
  - `ClassPathXmlApplicationContext("xxx.xml")`：从 classpath 加载 XML 配置。
  - `FileSystemXmlApplicationContext("/path/xxx.xml")`：从文件系统加载。
  - `AnnotationConfigApplicationContext(Config.class)`：基于 Java Config。
- `context.getBean(id)` / `context.getBean(id, Class)` / `context.getBean(Class)`：从容器取对象。
- `context.getBeanDefinitionNames()`：列出所有已注册的 Bean ID（调试好帮手）。
- 三种配置形式：**XML / 注解 / Java Config**，本质都是给容器一份 Bean 定义清单。

## 5. 生产场景怎么用

- **Spring Boot 自动装配**：`@SpringBootApplication` 启动时创建 IOC 容器，扫描所有 `@Component`，自动 new + 装配。
- **业务分层解耦**：`Controller` 依赖 `Service`，`Service` 依赖 `Dao`，全部交给容器装配，业务代码只关注接口。
- **替换实现易如反掌**：MySQL 改 Oracle，只需改 `<bean>` 的实现类，业务代码零修改。
- **统一管理生命周期**：Bean 的创建、初始化、销毁、单例/多例都由容器管。
- **集成第三方组件**：DataSource、RedisTemplate、RabbitTemplate 全部声明为 Bean，到处注入使用。

## 6. 容易踩的坑

- **混淆 IOC 和 DI**：IOC 是思想（控制权反转），DI 是手段（具体怎么注入）。
- **以为 IOC 就是工厂模式**：工厂模式只解决创建，IOC 还管装配、生命周期、AOP 增强、配置解耦。
- **`getBean` 用得满地都是**：业务代码不该手动 `getBean`，应该让容器把依赖注入进来；只有顶层启动代码才需要 `getBean`。
- **类没在容器中却到处注入**：忘了写 `<bean>` 或 `@Component`，启动报 `NoSuchBeanDefinitionException`。
- **觉得 IOC 拖慢了速度**：启动期 Bean 创建是一次性成本；运行期容器只是 Map 查找，几乎零损耗。

## 7. 这个 Demo 可以怎么补强

- 写一份"无 IOC + 复杂依赖"的代码（Service 依赖 5 个 Dao + 3 个 Util），手动 new 一遍，体会"自己组装"的痛苦。
- 用 `context.getBeanDefinitionNames()` 打印容器里的所有 Bean，理解容器内部结构。
- 在 XML 里把 `Child` 的 `apple` 引用改成另一个 `Apple` Bean，验证"换实现 = 改一行 XML"。
- 试着读取 `applicationContext.xml` 但故意写错 `class` 路径，观察启动期就报错（fail-fast 价值）。
- 迁移到 Spring Boot，对比 XML 和 Boot 自动装配的差异。

## 8. 一句话总结

IOC 是"我不 new，容器替我 new"的设计思想，DI 是"容器帮我把依赖装齐"的具体手段；从此业务代码只关心接口和逻辑，对象组装和生命周期统统交给 Spring。
