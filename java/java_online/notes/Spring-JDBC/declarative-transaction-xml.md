---
firstRecorded: 2026-11-23
---

# 声明式事务——XML 配置方式

## 1. 这个知识点是什么

- **声明式事务**：不在业务代码里写 commit/rollback，而是通过配置让 Spring 自动管理事务。本质是 **AOP 环绕通知**。
- 触发机制：目标方法正常返回 → 自动提交；抛出**运行时异常** → 自动回滚。
- XML 配置三要素：
  1. 配置事务管理器（`DataSourceTransactionManager`）。
  2. 配置事务通知（`<tx:advice>`），声明哪些方法需要事务、传播行为是什么。
  3. 绑定切点（`<aop:config>` + `<aop:pointcut>`），描述事务通知的作用范围。

## 2. Demo 想表达什么

`s02` 项目在 `s01` 的基础上去掉了编程式事务代码，改用 XML 声明式事务：

- `applicationContext.xml`：完整展示了三要素配置。
- `EmployeeService.batchImport()`：方法体里**没有任何事务代码**，只有业务逻辑。
- `BatchService.importJob1()` / `importJob2()`：演示 `REQUIRES_NEW` 传播行为——每个子方法独立事务。
- `EmployeeService.startImportJob()`：主方法调用两个子方法，中间抛异常，观察哪些数据被提交、哪些被回滚。

## 3. 核心代码解析

### 3.1 XML 配置（三要素）

```xml
<!-- 1. 事务管理器 -->
<bean id="transactionManager"
      class="org.springframework.jdbc.datasource.DataSourceTransactionManager">
    <property name="dataSource" ref="dataSource"/>
</bean>

<!-- 2. 事务通知：决定哪些方法用事务、用什么传播行为 -->
<tx:advice id="txAdvice" transaction-manager="transactionManager">
    <tx:attributes>
        <tx:method name="batchImport" propagation="REQUIRED"/>
        <tx:method name="batch*" propagation="REQUIRED"/>
        <tx:method name="find*" propagation="NOT_SUPPORTED" read-only="true"/>
        <tx:method name="get*" propagation="NOT_SUPPORTED" read-only="true"/>
        <tx:method name="importJob1" propagation="REQUIRES_NEW"/>
        <tx:method name="importJob2" propagation="REQUIRES_NEW"/>
        <tx:method name="*" propagation="REQUIRED"/>
    </tx:attributes>
</tx:advice>

<!-- 3. 绑定切点：哪些类的哪些方法受事务通知管理 -->
<aop:config>
    <aop:pointcut id="pointcut"
                  expression="execution(* com.imooc..*Service.*(..))"/>
    <aop:advisor advice-ref="txAdvice" pointcut-ref="pointcut"/>
</aop:config>
```

### 3.2 Service 层（无事务代码）

```java
public class EmployeeService {
    private EmployeeDao employeeDao;
    private BatchService batchService;

    public void batchImport() {
        for (int i = 1; i <= 10; i++) {
            Employee employee = new Employee();
            employee.setEno(8000 + i);
            // ... 设置属性
            employeeDao.insert(employee);
        }
    }

    public void startImportJob() {
        batchService.importJob1();       // REQUIRES_NEW → 独立事务
        if (1 == 1) {
            throw new RuntimeException("意料之外的异常");
        }
        batchService.importJob2();       // 不会执行到
    }
}
```

### 3.3 代码说明

- `batchImport` 匹配 `propagation="REQUIRED"`：方法执行期间处于一个事务中，抛异常全部回滚。
- `startImportJob` 调用 `importJob1`（`REQUIRES_NEW`）：`importJob1` 开启**独立事务**，执行完立即提交。即使主方法后面抛异常，`importJob1` 的数据**不会被回滚**。
- `importJob2` 因为主方法在它之前就抛了异常，根本不会执行。
- `find*` / `get*` 配置 `NOT_SUPPORTED` + `read-only`：查询方法不开事务，减少数据库锁开销。
- 切点表达式 `execution(* com.imooc..*Service.*(..))` 表示"com.imooc 包及子包下所有以 Service 结尾的类的所有方法"。

## 4. 相关 API / 语法 / 常用写法

### `<tx:method>` 属性一览

| 属性 | 含义 | 默认值 |
| ---- | ---- | ------ |
| `name` | 方法名匹配（支持 `*` 通配） | 必填 |
| `propagation` | 传播行为 | `REQUIRED` |
| `isolation` | 隔离级别 | `DEFAULT`（跟数据库） |
| `timeout` | 超时秒数 | -1（无限制） |
| `read-only` | 是否只读 | `false` |
| `rollback-for` | 指定哪些异常触发回滚 | 运行时异常 |
| `no-rollback-for` | 指定哪些异常不回滚 | 无 |

### 切点表达式常见写法

```text
execution(* com.company.service.*.*(..))       // service 包下所有类所有方法
execution(* com.company..*Service.*(..))       // 任意子包中以 Service 结尾的类
execution(public * *(..))                      // 所有 public 方法
```

## 5. 生产场景怎么用

- **传统 SSM 项目**：XML 声明式事务是标配，Service 层统一配置 `<tx:advice>`。
- **按方法名约定**：`save*`、`update*`、`delete*` 走 `REQUIRED`；`find*`、`get*`、`list*` 走 `NOT_SUPPORTED` + `read-only`。
- **批量任务隔离**：子任务用 `REQUIRES_NEW`，一个子任务失败不影响已完成的其他子任务。
- **超时控制**：对慢 SQL 方法设置 `timeout="30"`，超时自动回滚，防止长事务锁表。
- **与 AOP 日志/权限共存**：多个 `<aop:advisor>` 可以叠加，通过 `order` 属性控制执行顺序。

## 6. 容易踩的坑

- **切点没覆盖到目标类**：表达式写错导致事务根本没生效，数据"裸奔"。排查方式：开启 `logging.level.org.springframework.transaction=DEBUG`。
- **方法名不匹配**：`<tx:method name="batch*">` 只匹配以 `batch` 开头的方法，`batchImport` 匹配但 `startBatch` 不匹配。
- **自调用失效**：同一个类内部 `this.batchImport()` 不走代理，事务不生效。必须通过**注入的 Bean 引用**调用。
- **受检异常默认不回滚**：`throws IOException` 这类受检异常不会触发回滚，需要显式配置 `rollback-for="java.lang.Exception"`。
- **`REQUIRES_NEW` 的连接消耗**：每个新事务都需要一个独立连接，嵌套层数多时可能耗尽连接池。
- **`read-only` 不是绝对只读**：它只是给数据库一个"优化提示"，MySQL InnoDB 会跳过 undo log 记录，但不会阻止你执行 INSERT。

## 7. 这个 Demo 可以怎么补强

- 在 `batchImport` 里打开 `if(i==3) throw ...`，验证前两条数据确实被回滚。
- 把 `importJob1` 的传播行为从 `REQUIRES_NEW` 改成 `REQUIRED`，观察主方法异常时 `importJob1` 的数据是否也被回滚。
- 加 `rollback-for="java.lang.Exception"` 配置，测试受检异常是否也能触发回滚。
- 加 `timeout="5"` 并在方法里 `Thread.sleep(6000)`，观察超时回滚行为。
- 开启 Spring 事务日志，观察 `Creating new transaction` / `Participating in existing transaction` 的输出。

## 8. 一句话总结

XML 声明式事务 = 事务管理器 + `<tx:advice>` 定义规则 + `<aop:config>` 绑定切点；业务代码零侵入，方法正常返回就提交、抛运行时异常就回滚。
