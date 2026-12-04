---
firstRecorded: 2026-11-23
---

# Spring JDBC 基础与 JdbcTemplate 使用

## 1. 这个知识点是什么

- **Spring JDBC** 是 Spring 框架中处理关系型数据库的模块，对原生 JDBC API 进行了封装，消除了手动管理 `Connection`、`PreparedStatement`、`ResultSet` 的繁琐代码。
- **JdbcTemplate** 是 Spring JDBC 的核心类，提供了数据表增删改查的统一 API，开发者只需关注 SQL 和参数绑定。
- 使用三步法：引入 `spring-jdbc` 依赖 → 配置 `DataSource` → 在 DAO 中注入 `JdbcTemplate`。

## 2. Demo 想表达什么

`s01` 项目是一个完整的 Spring JDBC 入门示例：

- `Employee.java`：实体类，映射 `employee` 表。
- `EmployeeDao.java`：DAO 层，注入 `JdbcTemplate`，演示查询/新增/修改/删除全套 API。
- `applicationContext.xml`：配置 DataSource → JdbcTemplate → DAO 的 Bean 依赖链。
- `JdbcTemplateTestor.java`：JUnit 测试类，验证各 API 的调用效果。

教学目标：跑通"配置 → 注入 → 调用"的完整链路，理解 JdbcTemplate 如何替代原生 JDBC。

## 3. 核心代码解析

### 3.1 XML 配置（三层 Bean 依赖）

```xml
<!-- 1. 数据源：描述数据库连接信息 -->
<bean id="dataSource" class="org.springframework.jdbc.datasource.DriverManagerDataSource">
    <property name="driverClassName" value="com.mysql.cj.jdbc.Driver"/>
    <property name="url" value="jdbc:mysql://localhost:3306/imooc?useSSL=false&amp;..."/>
    <property name="username" value="root"/>
    <property name="password" value="root"/>
</bean>

<!-- 2. JdbcTemplate：持有 DataSource，提供 CRUD API -->
<bean id="jdbcTemplate" class="org.springframework.jdbc.core.JdbcTemplate">
    <property name="dataSource" ref="dataSource"/>
</bean>

<!-- 3. DAO：注入 JdbcTemplate -->
<bean id="employeeDao" class="com.imooc.spring.jdbc.dao.EmployeeDao">
    <property name="jdbcTemplate" ref="jdbcTemplate"/>
</bean>
```

### 3.2 DAO 层核心 API

```java
public class EmployeeDao {
    private JdbcTemplate jdbcTemplate;

    // 查询单条 → queryForObject
    public Employee findById(Integer eno) {
        String sql = "select * from employee where eno = ?";
        return jdbcTemplate.queryForObject(sql, new Object[]{eno},
                new BeanPropertyRowMapper<>(Employee.class));
    }

    // 查询列表 → query
    public List<Employee> findByDname(String dname) {
        String sql = "select * from employee where dname = ?";
        return jdbcTemplate.query(sql, new Object[]{dname},
                new BeanPropertyRowMapper<>(Employee.class));
    }

    // 查询为 Map（无实体映射时） → queryForList
    public List<Map<String, Object>> findMapByDname(String dname) {
        String sql = "select eno as empno, salary as s from employee where dname = ?";
        return jdbcTemplate.queryForList(sql, new Object[]{dname});
    }

    // 新增/修改/删除统一用 update
    public void insert(Employee employee) {
        String sql = "insert into employee(eno,ename,salary,dname,hiredate) values(?,?,?,?,?)";
        jdbcTemplate.update(sql, new Object[]{
            employee.getEno(), employee.getEname(), employee.getSalary(),
            employee.getDname(), employee.getHiredate()
        });
    }

    public int update(Employee employee) {
        String sql = "UPDATE employee SET ename=?, salary=?, dname=?, hiredate=? WHERE eno=?";
        return jdbcTemplate.update(sql, new Object[]{...});
    }

    public int delete(Integer eno) {
        return jdbcTemplate.update("delete from employee where eno = ?", new Object[]{eno});
    }
}
```

### 3.3 代码说明

- `BeanPropertyRowMapper<>(Employee.class)` 自动将结果集列名映射到同名属性（驼峰/下划线自动转换）。
- `queryForObject` 查不到数据会抛 `EmptyResultDataAccessException`，不是返回 `null`。
- `queryForList` 适合"列名不固定"或"不想建实体"的临时查询，每行是一个 `Map<String, Object>`。
- `update` 方法统一处理 INSERT / UPDATE / DELETE，返回受影响行数。
- `?` 占位符 + `Object[]` 参数绑定，底层走 `PreparedStatement`，天然防 SQL 注入。

## 4. 相关 API / 语法 / 常用写法

| 方法 | 用途 | 返回值 |
| ---- | ---- | ------ |
| `queryForObject(sql, args, RowMapper)` | 查单条 | `T` |
| `query(sql, args, RowMapper)` | 查列表 | `List<T>` |
| `queryForList(sql, args)` | 查列表为 Map | `List<Map<String,Object>>` |
| `queryForObject(sql, args, Class)` | 查单值（count/max） | `Integer` / `Long` 等 |
| `update(sql, args)` | 增/删/改 | `int`（影响行数） |
| `batchUpdate(sql, List<Object[]>)` | 批量写入 | `int[]` |

## 5. 生产场景怎么用

- **Spring Boot 自动配置**：Boot 项目只需 `spring.datasource.*` 配置，`JdbcTemplate` 自动注入，无需手动声明 Bean。
- **轻量查询**：不想引入 MyBatis/JPA 的小模块，直接 `@Autowired JdbcTemplate` 写 SQL。
- **报表/统计**：复杂聚合 SQL 用 `queryForList` 返回 Map，避免为一次性查询建实体。
- **数据迁移脚本**：`batchUpdate` 批量插入/更新，配合事务控制。
- **与 MyBatis 共存**：同一项目里 MyBatis 管常规 CRUD，JdbcTemplate 管动态拼接或临时 SQL。

## 6. 容易踩的坑

- `queryForObject` 查不到数据**抛异常**而非返回 null。安全写法：
  ```java
  List<Employee> list = jdbcTemplate.query(sql, args, mapper);
  return list.isEmpty() ? null : list.get(0);
  ```
- `DriverManagerDataSource` 是**无连接池**的简易实现，每次 `getConnection()` 都新建连接。生产必须换成 HikariCP / Druid。
- `new Object[]{...}` 传参时类型要和 SQL 占位符对应，`Date` 类型注意是 `java.util.Date` 还是 `java.sql.Date`。
- `BeanPropertyRowMapper` 要求实体有**无参构造**和标准 setter，否则映射失败。
- 忘记配置 `characterEncoding=UTF-8` 导致中文乱码，是新手最常见的环境问题。

## 7. 这个 Demo 可以怎么补强

- 把 `DriverManagerDataSource` 换成 `HikariDataSource`，体验连接池配置。
- 加一个 `queryForObject(sql, args, Integer.class)` 的 count 查询示例。
- 用 `NamedParameterJdbcTemplate` 替代 `?` 占位符，写 `:name` 风格的命名参数。
- 加 `batchUpdate` 批量插入示例，对比逐条 insert 的性能差异。
- 迁移到 Spring Boot，感受零 XML 配置的简洁。

## 8. 一句话总结

JdbcTemplate 把原生 JDBC 的"获取连接 → 创建语句 → 绑定参数 → 执行 → 关闭资源"压缩成一行调用；查询用 `query` 系列，写入用 `update`，参数绑定天然防注入。
