---
firstRecorded: 2026-11-23
---

# 构造方法注入与集合注入

## 1. 这个知识点是什么

- **构造方法注入**：通过 `<constructor-arg>` 在 Bean 创建时由容器调用带参构造方法完成依赖装配。
- 与 setter 注入的区别：
  - 构造注入在对象**出生时**就完成依赖装配，对象一旦创建就处于"完整状态"。
  - setter 注入在对象创建后逐个调用 set 方法，过程中存在"半初始化"状态。
- 集合注入：`<list>` / `<set>` / `<map>` / `<props>` 分别对应 `List` / `Set` / `Map` / `Properties` 字段。

## 2. Demo 想表达什么

- `s03` 的 `andy` Bean 用构造方法注入：`<constructor-arg name="name">` + `<constructor-arg name="apple" ref="...">`。
- `s04` 的 `Company` 演示了三种集合注入：`Set<String> rooms`、`Map<String, Computer> computers`、`Properties info`。

教学目标：补齐除 setter 外的另一种主流注入方式，并演示复杂集合属性的 XML 表达。

## 3. 核心代码解析

### 3.1 构造方法注入

```xml
<!-- 按参数名注入 -->
<bean id="andy" class="com.imooc.spring.ioc.entity.Child">
    <constructor-arg name="name" value="安迪"/>
    <constructor-arg name="apple" ref="sourApple"/>
</bean>

<!-- 按位置索引注入 -->
<bean id="apple3" class="com.imooc.spring.ioc.entity.Apple">
    <constructor-arg index="0" value="红富士"/>
    <constructor-arg index="1" value="欧洲"/>
    <constructor-arg index="2" value="红色"/>
</bean>

<!-- 按类型注入（多个相同类型时不推荐） -->
<bean id="x" class="...">
    <constructor-arg type="java.lang.String" value="hello"/>
    <constructor-arg type="int" value="42"/>
</bean>
```

```java
public class Child {
    private String name;
    private Apple apple;

    // 容器调用这个构造方法
    public Child(String name, Apple apple) {
        this.name = name;
        this.apple = apple;
    }
}
```

### 3.2 集合注入

```java
public class Company {
    private Set<String> rooms;
    private Map<String, Computer> computers;
    private Properties info;
    // setter 省略
}
```

```xml
<bean id="company" class="com.imooc.spring.ioc.entity.Company">
    <!-- Set<String> -->
    <property name="rooms">
        <set>
            <value>2001-总裁办</value>
            <value>2003-总经理办公室</value>
            <value>2010-研发部会议室</value>
        </set>
    </property>

    <!-- Map<String, Computer> -->
    <property name="computers">
        <map>
            <entry key="dev-88172" value-ref="c1"/>
            <entry key="dev-88173">
                <bean class="com.imooc.spring.ioc.entity.Computer">
                    <constructor-arg name="brand" value="联想"/>
                    <constructor-arg name="type" value="笔记本"/>
                </bean>
            </entry>
        </map>
    </property>

    <!-- Properties (Map<String,String> 的特化) -->
    <property name="info">
        <props>
            <prop key="phone">010-12345678</prop>
            <prop key="address">北京市朝阳区XX路XX大厦</prop>
            <prop key="website">http://www.xxx.com</prop>
        </props>
    </property>
</bean>
```

### 3.3 代码说明

- `<constructor-arg name="name">` 要求编译时保留参数名（`-parameters` 选项），否则只能用 `index` 或 `type`。
- 集合注入时：
  - `<value>` 写静态值
  - `value-ref` 引用容器中的 Bean
  - 嵌套 `<bean>` 创建匿名内嵌对象
- `<set>` 自动去重，重复写两遍 `2010-研发部会议室` 最终只保留一份。
- `<props>` 是 `Properties` 专用，key/value 都是 String，比 `<map>` 更简洁。

## 4. 相关 API / 语法 / 常用写法

### `<constructor-arg>` 三种定位方式

| 方式 | 写法 | 适用场景 |
| ---- | ---- | -------- |
| 参数名 | `name="title"` | 推荐，可读性最好（需 `-parameters`） |
| 索引 | `index="0"` | 编译未保留参数名时备选 |
| 类型 | `type="java.lang.String"` | 同类型多个参数时易混淆，不推荐 |

### setter 注入 vs 构造注入对比

| 维度 | setter 注入 | 构造注入 |
| ---- | ----------- | -------- |
| 必填依赖 | 无强制 | 强制（参数必传） |
| 可变依赖 | 容易（再次 set） | 难（创建后不可改） |
| 不可变性 | 弱（字段可改） | 强（配合 final） |
| 循环依赖 | 容器可解决 | 容器无法解决 |
| 部分初始化 | 可能存在 | 不存在 |
| Spring 推荐 | 可选依赖 | **必填依赖（官方推荐）** |

## 5. 生产场景怎么用

- **必填依赖用构造注入**：Service 依赖的 Dao 是必须的，构造注入让"Service 没有 Dao 就根本创建不了"，更安全。
- **可选依赖用 setter**：日志、监控等"有更好、没有也能跑"的依赖。
- **不可变 Bean**：所有字段 `final` + 构造注入，对象状态不可变，线程安全。
- **集合配置**：`<list>` 注入一组拦截器、过滤器、消息处理器。
- **`Properties` 注入**：第三方组件的配置参数（如 JDBC URL、连接池参数）。
- **Spring 4.3+ 单构造方法**：唯一构造方法可省略 `@Autowired`，自动用构造注入。

## 6. 容易踩的坑

- **构造参数名匹配失败**：编译时未加 `-parameters`，`name="apple"` 解析为 `arg0`，找不到对应参数。
- **多个构造方法歧义**：同名同位置但类型不同的构造方法，`<constructor-arg>` 可能匹配错。建议明确写 `type` 或使用 `index`。
- **循环依赖 + 构造注入** = 启动失败：A 构造里需要 B，B 构造里需要 A，容器无法解决（默认设置下）。
- **`<set>` 元素相等性**：依赖元素的 `equals/hashCode`，自定义对象要正确实现。
- **`<map>` key 类型限制**：默认 key 是 String，复杂 key 类型需要 `key-ref` 引用 Bean。
- **`Properties` vs `Map<String, String>`**：`Properties` 继承自 `Hashtable`，线程安全但性能较差；现代代码更推荐 `Map<String, String>`。

## 7. 这个 Demo 可以怎么补强

- 把 `Child` 字段改成 `private final`，演示构造注入 + 不可变对象。
- 故意造一个循环依赖（A 构造需要 B，B 构造需要 A），观察启动报 `BeanCurrentlyInCreationException`。
- 在 `Computer` 上同时支持 setter 注入和构造注入，对比两种 XML 写法。
- 加一个 `List<String> tags` 字段演示 `<list>` 注入。
- 用 `@ConfigurationProperties` 替代 `<props>`，对比 Spring Boot 风格的配置加载。

## 8. 一句话总结

构造注入 = 出生即完整、强制依赖、推荐配合 `final` 做不可变；集合注入用 `<list>/<set>/<map>/<props>` 对应四种集合类型；必填依赖优先构造注入，可选依赖用 setter。
