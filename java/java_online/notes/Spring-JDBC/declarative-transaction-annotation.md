---
firstRecorded: 2026-11-23
---

# 声明式事务——注解配置方式与事务传播行为

## 1. 这个知识点是什么

- **注解式声明事务**：用 `@Transactional` 注解替代 XML 中的 `<tx:advice>` + `<aop:config>`，更简洁。
- 开启方式：XML 中加 `<tx:annotation-driven/>`，或 Spring Boot 中 `@EnableTransactionManagement`（Boot 默认已开启）。
- `@Transactional` 可以放在**类上**（对该类所有 public 方法生效）或**方法上**（仅当前方法生效，优先级高于类级别）。
- **事务传播行为（Propagation）**：定义多个事务方法嵌套调用时，事务如何传递和隔离。

## 2. Demo 想表达什么

`s03` 项目是注解版声明式事务的完整示例：

- `applicationContext.xml`：只需 `<tx:annotation-driven/>` 一行开启注解事务。
- `EmployeeService`：类级别 `@Transactional`（默认 `REQUIRED`），查询方法单独标注 `NOT_SUPPORTED` + `readOnly`。
- `BatchService`：类级别 `@Transactional(propagation = NOT_SUPPORTED, readOnly = true)`，写入方法单独标注 `REQUIRES_NEW`。
- `startImportJob()`：主方法（REQUIRED）调用两个子方法（REQUIRES_NEW），中间抛异常，演示传播行为的实际效果。

## 3. 核心代码解析

### 3.1 XML 开启注解事务

```xml
<!-- 事务管理器 -->
<bean id="transactionManager"
      class="org.springframework.jdbc.datasource.DataSourceTransactionManager">
    <property name="dataSource" ref="dataSource"/>
</bean>
<!-- 一行开启注解式声明事务 -->
<tx:annotation-driven transaction-manager="transactionManager"/>
```

### 3.2 Service 层注解使用

```java
@Service
@Transactional  // 类级别：所有方法默认 REQUIRED
public class EmployeeService {
    @Resource
    private EmployeeDao employeeDao;
    @Resource
    private BatchService batchService;

    // 查询方法：不需要事务，标记只读
    @Transactional(propagation = Propagation.NOT_SUPPORTED, readOnly = true)
    public Employee findById(Integer eno) {
        return employeeDao.findById(eno);
    }

    // 写入方法：继承类级别的 REQUIRED
    public void batchImport() {
        for (int i = 1; i <= 10; i++) {
            if (i == 3) throw new RuntimeException("意料之外的异常");
            // ... insert
        }
    }

    // 主方法调用子方法，演示传播行为
    public void startImportJob() {
        batchService.importJob1();   // REQUIRES_NEW → 独立事务，立即提交
        if (1 == 1) throw new RuntimeException("意料之外的异常");
        batchService.importJob2();   // 不会执行
    }
}
```

```java
@Service
@Transactional(propagation = Propagation.NOT_SUPPORTED, readOnly = true)
public class BatchService {
    @Resource
    private EmployeeDao employeeDao;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void importJob1() {
        for (int i = 1; i <= 10; i++) {
            // ... insert 研发部员工
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void importJob2() {
        for (int i = 1; i <= 10; i++) {
            // ... insert 市场部员工
        }
    }
}
```

### 3.3 代码说明

- `EmployeeService.startImportJob()` 传播行为是 `REQUIRED`（类级别默认），进入时开启主事务。
- 调用 `batchService.importJob1()` 时，因为 `importJob1` 标注了 `REQUIRES_NEW`，Spring 会**挂起主事务**，为 `importJob1` 开启一个全新的独立事务。
- `importJob1` 正常执行完毕 → 独立事务**立即提交**，研发部 10 条数据入库。
- 回到主方法，抛出异常 → 主事务回滚。但 `importJob1` 已经提交，**不受影响**。
- `importJob2` 根本没执行到，所以市场部数据不存在。

## 4. 七种事务传播行为

| 传播行为 | 含义 | 典型场景 |
| -------- | ---- | -------- |
| **REQUIRED**（默认） | 有事务就加入，没有就新建 | 绝大多数写操作 |
| **REQUIRES_NEW** | 总是新建独立事务，挂起外层事务 | 子任务独立提交（日志记录、审计） |
| **SUPPORTS** | 有事务就加入，没有就以非事务方式执行 | 查询方法（兼容有无事务的调用方） |
| **NOT_SUPPORTED** | 以非事务方式执行，挂起外层事务 | 纯查询、不需要事务保护的操作 |
| **MANDATORY** | 必须在已有事务中运行，否则抛异常 | 强制要求调用方提供事务上下文 |
| **NEVER** | 必须在无事务环境中运行，否则抛异常 | 确保某些操作绝不在事务中执行 |
| **NESTED** | 在当前事务中创建保存点（Savepoint），回滚只到保存点 | 部分回滚（子操作失败不影响主流程） |

### REQUIRED vs REQUIRES_NEW 对比（Demo 核心）

```text
主方法 (REQUIRED)
├── importJob1 (REQUIRES_NEW) → 独立事务，提交后不受主方法影响
├── 主方法抛异常 → 主事务回滚
└── importJob2 (REQUIRES_NEW) → 未执行

结果：importJob1 数据已提交，importJob2 数据不存在
```

如果 `importJob1` 也是 `REQUIRED`：
```text
主方法 (REQUIRED)
├── importJob1 (REQUIRED) → 加入主事务
├── 主方法抛异常 → 主事务回滚（包括 importJob1 的数据）
└── importJob2 (REQUIRED) → 未执行

结果：所有数据都被回滚
```

## 5. 生产场景怎么用

- **Service 类级别 `@Transactional`**：所有写方法默认有事务保护。
- **查询方法 `@Transactional(readOnly = true)`**：告诉数据库可以做只读优化（MySQL InnoDB 跳过 undo log）。
- **操作日志/审计**：用 `REQUIRES_NEW`，即使主业务回滚，日志也要保留。
- **消息发送确认**：`REQUIRES_NEW` 确保消息状态独立于主业务事务。
- **批量任务分段**：每段用 `REQUIRES_NEW`，一段失败不影响已完成的段。
- **Spring Boot 默认配置**：`@SpringBootApplication` 自动开启事务管理，无需 `<tx:annotation-driven/>`。

## 6. 容易踩的坑

- **自调用失效**：同一个类内 `this.importJob1()` 不走 AOP 代理，`@Transactional` 不生效。必须通过注入的 Bean 调用。
  ```java
  // ❌ 自调用，事务注解无效
  public void startImportJob() { this.importJob1(); }
  // ✅ 通过注入的 Bean 调用
  public void startImportJob() { batchService.importJob1(); }
  ```
- **private 方法上的 `@Transactional` 无效**：Spring AOP 基于代理，只拦截 public 方法。
- **受检异常默认不回滚**：`throws IOException` 不会触发回滚。需要 `@Transactional(rollbackFor = Exception.class)`。
- **`REQUIRES_NEW` 连接消耗**：每个新事务需要独立连接，嵌套过深会耗尽连接池。
- **类级别 `@Transactional` 覆盖过广**：所有 public 方法都有事务，包括不需要事务的查询方法。建议查询方法显式标注 `NOT_SUPPORTED`。
- **`readOnly = true` 不阻止写入**：它只是优化提示，不是强制约束。如果在 readOnly 方法里执行了 INSERT，数据照样入库。
- **异常被 catch 吞掉**：方法内部 `try/catch` 了异常但没重新抛出，Spring 认为方法正常返回，事务会提交而非回滚。

## 7. 这个 Demo 可以怎么补强

- 把 `importJob1` 改成 `REQUIRED`，重新跑 `startImportJob`，对比数据是否被回滚。
- 加一个 `NESTED` 传播行为的示例，演示 Savepoint 部分回滚。
- 在 `batchImport` 里 catch 异常但不重新抛出，观察事务是否仍然提交（验证"吞异常"陷阱）。
- 加 `rollbackFor = Exception.class`，测试受检异常的回滚行为。
- 演示自调用失效：在 `EmployeeService` 内部直接调用自己的 `@Transactional` 方法，观察事务不生效。
- 迁移到 Spring Boot，去掉所有 XML，用 `@EnableTransactionManagement` + `application.yml` 配置。

## 8. 一句话总结

`@Transactional` 一个注解搞定事务；传播行为决定嵌套调用时"共享事务还是各自独立"——`REQUIRED` 共享、`REQUIRES_NEW` 独立，是最常用的两种；注意自调用失效和受检异常默认不回滚这两个经典坑。
