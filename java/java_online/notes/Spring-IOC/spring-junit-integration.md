---
firstRecorded: 2026-11-23
---

# Spring 与 JUnit 4 整合：单元测试自动启动 IOC 容器

## 1. 这个知识点是什么

- 普通 JUnit 测试每个用例都要手写 `new ClassPathXmlApplicationContext(...)` 启动容器，繁琐且重复。
- Spring Test 模块提供 **`SpringJUnit4ClassRunner`**：把 JUnit 4 的执行权交给 Spring，测试运行前自动初始化 IOC 容器，并把容器中的 Bean 注入到测试类字段。
- 核心两个注解：
  - `@RunWith(SpringJUnit4ClassRunner.class)`：让 Spring 接管测试运行流程。
  - `@ContextConfiguration(locations = {"classpath:applicationContext.xml"})`：指定容器配置文件。
- 配合 `@Resource` / `@Autowired` 注入 Bean，直接当作普通对象调用。

## 2. Demo 想表达什么

`s09` 是最简版的 Spring + JUnit 整合：

- `applicationContext.xml`：配置 `userDao` 和 `userService` 两个 Bean。
- `SpringTestor.java`：用两个注解启动容器，注入 `UserService`，调用 `createUser()` 方法。

教学目标：让测试代码和业务代码享受同一套依赖装配，省去手动 `getBean`。

## 3. 核心代码解析

### 3.1 测试类

```java
import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.junit4.SpringJUnit4ClassRunner;
import javax.annotation.Resource;

// 把 JUnit 4 的执行权交给 Spring Test
@RunWith(SpringJUnit4ClassRunner.class)
// 指定要加载的容器配置（可以多个）
@ContextConfiguration(locations = {"classpath:applicationContext.xml"})
public class SpringTestor {

    @Resource
    private UserService userService;   // 直接从容器注入

    @Test
    public void testUserService() {
        userService.createUser();
    }
}
```

### 3.2 配置文件

```xml
<beans ...>
    <bean id="userDao" class="com.imooc.spring.ioc.dao.UserDao"/>
    <bean id="userService" class="com.imooc.spring.ioc.service.UserService">
        <property name="userDao" ref="userDao"/>
    </bean>
</beans>
```

### 3.3 必需依赖

```xml
<dependency>
    <groupId>junit</groupId>
    <artifactId>junit</artifactId>
    <version>4.12</version>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.springframework</groupId>
    <artifactId>spring-test</artifactId>
    <version>5.2.6.RELEASE</version>
    <scope>test</scope>
</dependency>
```

### 3.4 代码说明

- `@RunWith(SpringJUnit4ClassRunner.class)`：替换 JUnit 默认的 `BlockJUnit4ClassRunner`，让 Spring 的 `TestContextManager` 接管测试生命周期。
- 测试类**首次实例化时**触发容器加载，整个测试类共享一个 `ApplicationContext`（默认有缓存，多个测试类只要配置相同就复用同一个容器）。
- `@Resource` 等注解像在普通组件里一样工作——容器把对应 Bean 注入到字段。
- 整个测试不需要手写任何 `new ClassPathXmlApplicationContext`、不需要 `getBean`，业务关注点回归测试本身。

## 4. 相关 API / 语法 / 常用写法

### 多配置文件 / Java Config

```java
// 多个 XML
@ContextConfiguration(locations = {
    "classpath:applicationContext-dao.xml",
    "classpath:applicationContext-service.xml"
})

// Java Config
@ContextConfiguration(classes = AppConfig.class)

// 混合
@ContextConfiguration(locations = "classpath:base.xml", classes = TestConfig.class)
```

### 事务回滚（测试不污染数据库）

```java
@RunWith(SpringJUnit4ClassRunner.class)
@ContextConfiguration(locations = "classpath:applicationContext.xml")
@Transactional   // 整个测试方法在事务中执行，结束自动回滚
@Rollback        // 默认就是 true，可显式声明
public class UserServiceTest {
    @Resource UserService userService;

    @Test
    public void testCreate() {
        userService.createUser();   // 数据写入 → 测试结束自动回滚
    }
}
```

### Profile 切换

```java
@ActiveProfiles("test")  // 激活 test profile
```

### JUnit 5 时代的写法（对照）

```java
// JUnit 5 用 @ExtendWith 替代 @RunWith
@ExtendWith(SpringExtension.class)
@ContextConfiguration(classes = AppConfig.class)
public class UserServiceTest { ... }

// Spring Boot 项目更简单：
@SpringBootTest          // 一个注解搞定容器启动
class UserServiceTest { ... }
```

## 5. 生产场景怎么用

- **Service 层单元测试**：注入真实 `Service` + `Dao`，连测试数据库验证完整业务链路。
- **DAO/Mapper 测试**：配合 `@Transactional` + `@Rollback`，测完自动回滚不留垃圾数据。
- **多模块集成测试**：`@ContextConfiguration` 加载多份 XML 或多个 Config 类，验证模块间装配。
- **Mock + 真容器混合**：用 `@MockBean`（Spring Boot）替换某些 Bean 为 Mock 对象。
- **配置验证**：写一个空测试方法，仅启动容器，验证所有 Bean 能正常装配（"smoke test"）。

## 6. 容易踩的坑

- **缺少 `spring-test` 依赖**：报 `ClassNotFoundException: SpringJUnit4ClassRunner`。
- **JUnit 版本不匹配**：`SpringJUnit4ClassRunner` 是 JUnit 4 专用，JUnit 5 要换 `SpringExtension`。
- **配置路径写错**：`@ContextConfiguration(locations = "...")` 的路径错了，启动报 `FileNotFoundException`。
- **测试类必须 public**：JUnit 4 反射要求测试类和方法 public，否则跑不起来。
- **没加 `@Test`**：方法不会被识别为测试用例，体感是"运行后什么都没发生"。
- **静态 IOC 容器污染**：默认 Spring 会缓存 ApplicationContext 跨测试类复用。如果某些测试通过 `@DirtiesContext` 修改了容器状态，会污染后续测试，需要显式标 `@DirtiesContext` 强制重建。
- **数据未回滚**：忘了 `@Transactional` 或方法被 `@Rollback(false)` 覆盖，测试数据真的写库了。

## 7. 这个 Demo 可以怎么补强

- 加 `@Transactional` + 一个写库测试，验证回滚行为。
- 改用 `@ContextConfiguration(classes = Config.class)` 切到 Java Config 启动方式。
- 引入 Mockito，把 `UserDao` 替换成 Mock，演示"容器 + Mock 混合"。
- 升级到 JUnit 5：换成 `@ExtendWith(SpringExtension.class)`。
- 在 Spring Boot 项目里用 `@SpringBootTest` 代替这两个注解，体会零样板代码。
- 加 `@ActiveProfiles("test")` + 不同 Profile 的 XML，演示环境隔离。

## 8. 一句话总结

Spring + JUnit = `@RunWith(SpringJUnit4ClassRunner.class)` + `@ContextConfiguration`：测试自动启动容器、自动注入 Bean，写测试和写业务代码一样轻松；JUnit 5 换 `SpringExtension`，Spring Boot 直接 `@SpringBootTest`。
