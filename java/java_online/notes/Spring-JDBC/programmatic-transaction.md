---
firstRecorded: 2026-11-23
---

# 编程式事务（Programmatic Transaction）

## 1. 这个知识点是什么

- **编程式事务**：通过代码手动控制事务的开启、提交和回滚。开发者在业务逻辑中显式调用事务管理器的 API。
- 核心对象：`DataSourceTransactionManager`（事务管理器），提供 `getTransaction()`、`commit()`、`rollback()` 三个关键方法。
- 辅助对象：`TransactionDefinition`（事务定义，描述隔离级别、传播行为等）、`TransactionStatus`（事务状态，标记当前事务执行阶段）。
- 与声明式事务的区别：编程式事务**侵入业务代码**，灵活但耦合度高；声明式事务通过配置/注解实现，无需修改源码。

## 2. Demo 想表达什么

`s01/src/main/java/.../service/EmployeeService.java` 演示了一个典型的编程式事务场景：批量导入员工数据，要么全部成功提交，要么遇到异常全部回滚。

教学目标：
- 理解事务管理器的 API 调用流程。
- 体会 try/catch 中 commit 和 rollback 的配合。
- 为后续"声明式事务"做铺垫——看到编程式的繁琐，才能理解声明式的价值。

## 3. 核心代码解析

### 3.1 XML 配置

```xml
<!-- 事务管理器：绑定 DataSource -->
<bean id="transactionManager"
      class="org.springframework.jdbc.datasource.DataSourceTransactionManager">
    <property name="dataSource" ref="dataSource"/>
</bean>

<!-- Service 注入事务管理器 -->
<bean id="employeeService" class="...EmployeeService">
    <property name="employeeDao" ref="employeeDao"/>
    <property name="transactionManager" ref="transactionManager"/>
</bean>
```

### 3.2 Service 层事务控制

```java
public class EmployeeService {
    private EmployeeDao employeeDao;
    private DataSourceTransactionManager transactionManager;

    public void batchImport() {
        // 1. 定义事务的标准配置（隔离级别、传播行为等使用默认值）
        TransactionDefinition definition = new DefaultTransactionDefinition();
        // 2. 开启事务，返回事务状态对象
        TransactionStatus status = transactionManager.getTransaction(definition);
        try {
            for (int i = 1; i <= 10; i++) {
                Employee employee = new Employee();
                employee.setEno(8000 + i);
                employee.setEname("员工" + i);
                employee.setSalary(4000f);
                employee.setDname("市场部");
                employee.setHiredate(new Date());
                employeeDao.insert(employee);
            }
            // 3. 全部成功 → 提交事务
            transactionManager.commit(status);
        } catch (RuntimeException e) {
            // 4. 出现异常 → 回滚事务
            transactionManager.rollback(status);
            throw e;
        }
    }
}
```

### 3.3 代码说明

- `DefaultTransactionDefinition` 使用默认配置：隔离级别 = 数据库默认、传播行为 = `REQUIRED`、超时 = 无限制。
- `getTransaction(definition)` 开启事务并返回 `TransactionStatus`，后续 commit/rollback 都需要传入这个 status。
- 如果把 `if (i == 3) throw new RuntimeException(...)` 打开，前两条 insert 也会被回滚——这就是事务的原子性。
- `catch` 里必须显式 `rollback`，否则连接会处于"未完成事务"状态，可能导致连接泄漏。

## 4. 相关 API / 语法 / 常用写法

| 类/接口 | 作用 |
| ------- | ---- |
| `PlatformTransactionManager` | 事务管理器顶层接口，定义 `getTransaction` / `commit` / `rollback` |
| `DataSourceTransactionManager` | JDBC 场景的实现类 |
| `JpaTransactionManager` | JPA/Hibernate 场景的实现类 |
| `TransactionDefinition` | 描述事务属性（隔离级别、传播行为、超时、只读） |
| `TransactionStatus` | 当前事务的运行状态，可调用 `setRollbackOnly()` 标记必须回滚 |
| `TransactionTemplate` | 编程式事务的简化写法（回调风格），减少 try/catch 样板代码 |

**TransactionTemplate 简化写法**（Demo 未展示但生产常用）：
```java
TransactionTemplate txTemplate = new TransactionTemplate(transactionManager);
txTemplate.execute(status -> {
    // 业务逻辑...
    return null; // 正常返回 → 自动 commit；抛异常 → 自动 rollback
});
```

## 5. 生产场景怎么用

- **需要精细控制提交点**：一个方法里有多段逻辑，前半段要提交、后半段独立事务，声明式不好表达时用编程式。
- **动态决定是否回滚**：根据业务结果（而非异常）决定 `status.setRollbackOnly()`。
- **批量任务分段提交**：每 1000 条 commit 一次，避免长事务锁表。声明式事务做不到"方法内多次提交"。
- **与非 Spring 管理的资源协调**：手动控制事务边界，配合消息队列确认等。
- **测试/脚本**：一次性数据迁移脚本里，手动控制事务比配置注解更直观。

## 6. 容易踩的坑

- **忘记 rollback**：catch 里只打日志不回滚，事务悬挂，连接池耗尽。
- **catch 了 Exception 但只 rollback RuntimeException**：受检异常（如 `SQLException`）也需要回滚，否则数据不一致。
- **事务管理器和 DataSource 不匹配**：如果 DAO 用的 DataSource 和事务管理器绑定的不是同一个，事务形同虚设。
- **长事务**：循环里逐条 insert + 最后才 commit，如果数据量大，数据库锁持有时间过长，影响并发。
- **编程式事务代码散落各处**：每个 Service 方法都写一遍 try/commit/catch/rollback，维护成本高——这正是声明式事务要解决的问题。

## 7. 这个 Demo 可以怎么补强

- 打开 `if (i == 3) throw ...`，观察前两条数据是否真的被回滚。
- 把 `DefaultTransactionDefinition` 的隔离级别改为 `ISOLATION_READ_COMMITTED`，观察并发读的差异。
- 用 `TransactionTemplate` 重写 `batchImport`，对比代码量。
- 加一个"分段提交"示例：每 5 条 commit 一次，模拟大批量导入的生产做法。
- 故意让事务管理器绑定错误的 DataSource，验证"事务不生效"的现象。

## 8. 一句话总结

编程式事务 = 手动 `getTransaction → commit / rollback`；灵活但侵入代码，适合需要精细控制提交点的场景；日常 CRUD 优先用声明式事务。
