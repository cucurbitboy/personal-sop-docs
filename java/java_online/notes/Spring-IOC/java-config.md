---
firstRecorded: 2026-11-23
---

# Java Config：用 Java 代码替代 XML

## 1. 这个知识点是什么

- **Java Config**：Spring 3.0 引入的配置方式，用一个 Java 类（标注 `@Configuration`）+ 类内方法（标注 `@Bean`）完整替代 `applicationContext.xml`。
- 容器入口：`new AnnotationConfigApplicationContext(Config.class)`，传入配置类启动容器。
- 与注解配置（`@Component` 扫描）兼容：可以同时用 `@ComponentScan` 扫描 + `@Bean` 显式注册。

为什么需要它：
- 类型安全：配置错了**编译期**就报错，比 XML 拼写错误友好。
- 重构友好：IDE 能跟踪 Bean 之间的引用关系。
- 适合复杂逻辑：`@Bean` 方法内可以写任意 Java 代码，比 XML 表达能力强。

## 2. Demo 想表达什么

`s08` 用 `Config.java` 完整替代 XML：

- `@Configuration` 标记配置类。
- `@ComponentScan(basePackages = "com.imooc")` 同时启用注解扫描。
- 多个 `@Bean` 方法分别定义 `userDao`、`userDao1`、`userService`、`userController`。
- `@Primary` 指定多候选时的优先 Bean。
- `@Scope("prototype")` 设置作用域。
- 方法参数 `(UserDao udao, EmployeeDao employeeDao)` 自动按类型/名称从容器注入。

## 3. 核心代码解析

### 3.1 Java 配置类

```java
@Configuration  // 配置类，等价于一份 applicationContext.xml
@ComponentScan(basePackages = "com.imooc")  // 同时启用注解扫描
public class Config {

    @Bean  // 等价于 <bean id="userDao" class="...UserDao"/>
    public UserDao userDao() {
        UserDao userDao = new UserDao();
        System.out.println("已创建 " + userDao);
        return userDao;
    }

    @Bean
    @Primary  // 多个 UserDao 候选时优先选中
    public UserDao userDao1() {
        return new UserDao();
    }

    @Bean
    // 方法参数会按"先名称后类型"从容器中自动注入
    public UserService userService(UserDao udao, EmployeeDao employeeDao) {
        UserService userService = new UserService();
        userService.setUserDao(udao);
        userService.setEmployeeDao(employeeDao);
        return userService;
    }

    @Bean
    @Scope("prototype")  // 多例
    public UserController userController(UserService userService) {
        UserController controller = new UserController();
        controller.setUserService(userService);
        return controller;
    }
}
```

### 3.2 启动容器

```java
public class SpringApplication {
    public static void main(String[] args) {
        // 不再用 ClassPathXmlApplicationContext
        ApplicationContext context = new AnnotationConfigApplicationContext(Config.class);
        for (String id : context.getBeanDefinitionNames()) {
            System.out.println(id + ":" + context.getBean(id));
        }
    }
}
```

### 3.3 代码说明

- `@Bean` 方法名 = Bean ID（默认）。`userDao()` 方法 → Bean ID 为 `userDao`。
- 方法返回值 = Bean 类型，容器把返回的对象当作 Bean 管理。
- 方法参数注入：Spring 解析方法签名，按"参数名 → Bean 名"匹配；找不到同名再按类型匹配（与 `@Autowired` 一致）。
- `@Configuration` 类被 Spring 用 CGLIB 增强：同一个配置类内调用 `userDao()` 不会真的执行两次方法体，而是从容器拿单例（这是 `@Configuration` 与普通 `@Component` 的关键差异）。
- `@ComponentScan` 让该配置生效后，`@Service`、`@Repository` 等注解类同样会被注册——两套注解机制兼容共存。

## 4. 相关 API / 语法 / 常用写法

### `@Bean` 进阶用法

```java
@Bean(name = "myDataSource",
      initMethod = "init",
      destroyMethod = "close")
public DataSource dataSource() {
    HikariDataSource ds = new HikariDataSource();
    ds.setJdbcUrl(...);
    return ds;
}

// 条件装配（Spring Boot 常见）
@Bean
@ConditionalOnMissingBean       // 容器中没有该类型 Bean 才创建
@ConditionalOnProperty("feature.x.enabled")
public Feature feature() { ... }
```

### `@Import` 组合多个配置类

```java
@Configuration
@Import({DataSourceConfig.class, MvcConfig.class, SecurityConfig.class})
public class AppConfig { }
```

### `@PropertySource` 加载属性文件

```java
@Configuration
@PropertySource("classpath:config.properties")
public class Config {
    @Value("${jdbc.url}")
    private String jdbcUrl;
}
```

## 5. 三种配置方式对比

| 维度 | XML 配置 | 注解配置 (`@Component`) | Java Config (`@Bean`) |
| ---- | -------- | ----------------------- | --------------------- |
| 表达位置 | 单独 XML 文件 | 源码注解 | Java 类 |
| 类型安全 | 弱（字符串） | 强 | **最强（编译期）** |
| 适用对象 | 任意类（含第三方） | **自家源码** | **任意类（含第三方）** |
| 重构友好度 | 低 | 高 | 高 |
| 复杂逻辑 | 难表达 | 难表达 | **方法内任意 Java 代码** |
| 运行期可改 | 改 XML 重启 | 改源码重编 | 改源码重编 |

**实战推荐组合**：
- 自家业务类 → 注解配置（`@Service` / `@Autowired`）
- 第三方对象（DataSource / RedisTemplate / RestTemplate） → Java Config（`@Bean`）
- 仅在遗留系统或团队约定时使用 XML

## 6. 生产场景怎么用

- **Spring Boot 自动配置**：本质就是大量 Java Config 类（如 `DataSourceAutoConfiguration`），通过 `@ConditionalOn*` 条件化装配。
- **第三方 SDK 集成**：阿里云 OSS、腾讯云 COS 的客户端通过 `@Bean` 方法创建并配置。
- **多 DataSource**：`@Bean primaryDataSource()` + `@Bean secondaryDataSource()`，配合 `@Qualifier` 区分。
- **测试专用配置**：`@TestConfiguration` 在测试类中覆盖部分 Bean 定义。
- **环境隔离**：`@Profile("dev")` / `@Profile("prod")` 不同环境激活不同 `@Configuration`。

## 7. 容易踩的坑

- **`@Configuration` vs `@Component`**：两者都能放 `@Bean`，但只有 `@Configuration` 会被 CGLIB 增强保证"内部方法调用走容器"。`@Component` + `@Bean` 调用同类内 `@Bean` 方法会真的执行两次，破坏单例。
- **`@Bean` 方法签名误解**：方法参数是注入点而非"普通参数"，由容器自动填充。手动 `config.userService(...)` 调用会绕过容器。
- **同类型多 `@Bean` 不指定 `@Primary`**：使用方注入时报 `NoUniqueBeanDefinitionException`。
- **`@ComponentScan` 默认包**：不指定 `basePackages` 时，扫描配置类**所在包及子包**。配置类放错位置会扫不到业务类。
- **循环依赖 + 构造器注入**：在 `@Bean` 方法参数注入时若产生循环依赖，启动失败。
- **多 `@Configuration` Bean 重名**：两个配置类都定义同名 `@Bean`，启动报 Bean 冲突（除非开启 `spring.main.allow-bean-definition-overriding`）。

## 8. 这个 Demo 可以怎么补强

- 加 `@PropertySource("classpath:config.properties")` 演示属性文件加载。
- 用 `@Profile("dev")` / `@Profile("prod")` 区分两套配置。
- 把 `userService` 的 setter 注入改成构造注入，对比代码风格。
- 故意在 `@Component` 类上写 `@Bean` 方法（不用 `@Configuration`），观察单例破坏。
- 迁移到 Spring Boot：删掉 `Config`，使用 `@SpringBootApplication` + `@ConfigurationProperties`，体会自动配置的优雅。

## 9. 一句话总结

Java Config = 用 Java 代码写配置：`@Configuration` 类 + `@Bean` 方法替代 `<beans>`/`<bean>`；类型安全、IDE 友好、表达力最强；和 `@ComponentScan` 配合就是 Spring Boot 的"零 XML"基础。
