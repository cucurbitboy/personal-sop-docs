---
firstRecorded: 2026-11-23
---

# 注解配置：@Component / @Service / @Resource / @Autowired

## 1. 这个知识点是什么

- **注解配置**：用 `@Component` 系列注解替代 `<bean>`，用 `@Resource` / `@Autowired` 替代 `<property ref>`，让 Bean 定义直接长在源代码里。
- 与 XML 配置等价但更简洁——所有注解配置最终都被 Spring 解析成 `BeanDefinition`，和 XML 走的是同一套底层流程。
- 启用方式：XML 中加一行 `<context:component-scan base-package="..."/>`，告诉容器去哪些包扫描注解。

## 2. Demo 想表达什么

`s07` 演示了完整的注解配置：

- 启用：`<context:component-scan base-package="com.imooc"/>` + `<context:property-placeholder>`。
- 四种组件注解：`@Component`、`@Controller`、`@Service`、`@Repository` 标注在不同分层的类上。
- 依赖注入：`@Autowired` 字段注入、`@Resource` 按名注入、`@Value` 读取 properties。
- 生命周期：`@PostConstruct` 初始化、`@Scope("prototype")` 设置作用域。

## 3. 核心代码解析

### 3.1 启用注解扫描

```xml
<beans xmlns:context="http://www.springframework.org/schema/context" ...>
    <!-- 加载 properties 配置 -->
    <context:property-placeholder location="classpath:config.properties"/>
    <!-- 扫描 com.imooc 包及子包下的组件注解，自动实例化 -->
    <context:component-scan base-package="com.imooc"/>
</beans>
```

### 3.2 四种组件类型注解

```java
@Repository           // 持久层 (DAO)
public class UserDao implements IUserDao {
    public UserDao() {
        System.out.println("正在创建 UserDao: " + this);
    }
}

@Service              // 业务层
@Scope("prototype")   // 多例（默认 singleton）
public class UserService {
    @Value("${metaData}")               // 读取 config.properties 的 metaData
    private String metaData;

    @Autowired                          // 按类型注入
    private IUserDao udao;

    @PostConstruct                      // Bean 创建并注入完成后调用
    public void init() {
        System.out.println("初始化 UserService, metaData=" + metaData);
    }
}

@Controller           // 控制层
public class UserController { }

@Component            // 通用组件（无明确分层）
public class StringUtils { }
```

### 3.3 代码说明

- 四种注解功能上**完全等价**，都是把类标记为 Bean。差异在语义：
  - `@Repository`：持久层，额外做"数据访问异常转换"。
  - `@Service`：业务层。
  - `@Controller`：Web 控制器，配合 Spring MVC 路由生效。
  - `@Component`：通用组件，无明确分层时用。
- **默认 Bean ID = 类名首字母小写**：`UserDao` → `userDao`。可以用 `@Service("myService")` 显式指定。
- `@Autowired` 反射赋值时**会绕过 private 修饰符**，所以即使字段没 setter 也能注入。
- `@Value("${metaData}")` 中的 `${...}` 是占位符，配合 `<context:property-placeholder>` 加载 `config.properties` 后才生效。

## 4. @Autowired vs @Resource 的区别

| 维度 | `@Autowired` | `@Resource` |
| ---- | ------------ | ----------- |
| 来源 | Spring 自带 | JSR-250 标准注解 |
| 默认匹配规则 | **按类型** | **按名称**（找不到再按类型） |
| 自定义名称 | `@Qualifier("xxx")` | `@Resource(name="xxx")` |
| required 属性 | 有，可设 `false` 表示可选 | 无 |
| 兼容性 | 仅 Spring | 通用 Java 注解 |

```java
// @Autowired：先按类型，多个候选时按名称
@Autowired
@Qualifier("userOracleDao")
private IUserDao udao;

// @Resource：先按名称（属性名 udao），找不到再按类型
@Resource
private IUserDao udao;

// @Resource 显式指定名字
@Resource(name = "userOracleDao")
private IUserDao udao;
```

## 5. 常用注解一览

| 注解 | 作用 | 替代的 XML |
| ---- | ---- | ---------- |
| `@Component` | 标记为 Bean | `<bean>` |
| `@Repository` / `@Service` / `@Controller` | 分层语义化 Bean 标记 | `<bean>` |
| `@Autowired` | 按类型自动注入 | `<property ref>` |
| `@Qualifier("name")` | 配合 `@Autowired` 按名称注入 | - |
| `@Resource` | 按名称（默认）或类型注入 | `<property ref>` |
| `@Value("${key}")` | 注入配置值 | `<property value>` |
| `@Scope("prototype")` | 设置作用域 | `<bean scope>` |
| `@PostConstruct` | 初始化方法 | `init-method` |
| `@PreDestroy` | 销毁方法 | `destroy-method` |
| `@Lazy` | 懒加载 | `lazy-init="true"` |
| `@Primary` | 多个候选时优先选中 | - |

## 6. 生产场景怎么用

- **SSM/Spring Boot 项目**：注解配置已经是绝对主流，XML 仅用于"无源码、无法加注解"的第三方类。
- **Controller-Service-Dao 三层装配**：每层标 `@Controller` / `@Service` / `@Repository`，相互通过 `@Autowired` 注入，零 XML。
- **配置注入**：`@Value("${jdbc.url}")` 读 `application.properties`，配合 `@ConfigurationProperties` 批量绑定。
- **多实现切换**：接口有多个实现时，用 `@Primary` 指定默认，或用 `@Qualifier` 显式选择。
- **生命周期回调**：`@PostConstruct` 初始化连接池/缓存，`@PreDestroy` 释放资源。

## 7. 容易踩的坑

- **没扫描到 = Bean 不存在**：`<context:component-scan base-package="com.foo"/>` 包名写错，启动时该 Bean 找不到。
- **接口注入 vs 实现类注入**：`@Autowired private UserDao udao;` 直接依赖实现类，换实现就要改代码。**应该依赖接口** `private IUserDao udao;`。
- **`@Autowired` 找到多个候选**：抛 `NoUniqueBeanDefinitionException`，需要 `@Qualifier` 或 `@Primary` 消除歧义。
- **构造器注入 vs 字段注入**：字段注入便利但难测试（无法手动 new + 传 mock）；现代规范推荐**构造器注入**：
  ```java
  @Service
  public class UserService {
      private final IUserDao userDao;
      public UserService(IUserDao userDao) { this.userDao = userDao; }
  }
  ```
- **`@Value` 占位符没解析**：缺 `<context:property-placeholder>` 或 Spring Boot 的 `@PropertySource`，`${xxx}` 会被当作字面量。
- **同名 Bean 冲突**：两个不同包下都有 `UserDao`，扫描时 ID 都是 `userDao`，启动报错。
- **`@Resource` 在 Java 11+ 报错**：JDK 11 移除了 `javax.annotation`，需要单独引入 `jakarta.annotation-api` 或 `javax.annotation-api`。

## 8. 这个 Demo 可以怎么补强

- 把 `@Autowired` 字段注入改成构造器注入，对比单元测试可测性。
- 加一个 `UserOracleDao implements IUserDao`，用 `@Primary` 让它默认胜出。
- 改写 `@Resource(name="userOracleDao")`，演示按名称注入。
- 用 `@ComponentScan(basePackages="com.imooc", excludeFilters=...)` 做精细化扫描。
- 加 `@Lazy` 注解，启动时打印日志验证懒加载效果。

## 9. 一句话总结

注解配置 = 把 Bean 元信息长在源码里：`@Component` 系列声明 Bean，`@Autowired`/`@Resource` 装配依赖，`@Value` 注入配置；扫描包对、依赖接口而非实现，是现代 Spring 项目的默认姿势。
