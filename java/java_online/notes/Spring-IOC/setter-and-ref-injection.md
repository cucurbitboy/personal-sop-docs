---
firstRecorded: 2026-11-23
---

# 依赖注入：基于 Setter 与 ref 的 XML 配置

## 1. 这个知识点是什么

**依赖注入（Dependency Injection）**：将静态数据或其他对象设置到目标对象的属性中，完成关系关联。XML 中通过 `<property>` 标签实现 setter 注入。

两种值来源：
- **静态数值** → 用 `value` 属性（自动做类型转换）。
- **其他 Bean** → 用 `ref` 属性，按 Bean ID 引用。

setter 注入的本质：容器反射调用 `setXxx(...)` 方法。**前提**是属性必须有 public setter。

## 2. Demo 想表达什么

`s01` 和 `s03` 都用 setter 方式注入：

- `Apple` 有 `title / color / origin` 三个 String 属性，用 `value` 注入静态值。
- `Child` 有 `name`（String）和 `apple`（Apple 对象）两个属性，前者用 `value`，后者用 `ref` 引用容器中已存在的 Apple Bean。

教学目标：理解"value 注静态值，ref 注引用对象"——这是依赖注入最核心的两种语法。

## 3. 核心代码解析

### 3.1 静态值注入（value）

```xml
<bean id="sweetApple" class="com.imooc.spring.ioc.entity.Apple">
    <property name="title" value="红富士"/>
    <property name="color" value="红色"/>
    <property name="origin" value="欧洲"/>
    <property name="price" value="19.8"/>
</bean>
```

```java
public class Apple {
    private String title;
    private String color;
    private String origin;

    public void setTitle(String title) { this.title = title; }   // 容器调这个
    public void setColor(String color) { this.color = color; }
    public void setOrigin(String origin) { this.origin = origin; }
}
```

### 3.2 引用对象注入（ref）

```xml
<bean id="lily" class="com.imooc.spring.ioc.entity.Child">
    <property name="name" value="莉莉"/>
    <!-- ref 指向容器中已存在的 Bean ID -->
    <property name="apple" ref="sweetApple"/>
</bean>
```

```java
public class Child {
    private String name;
    private Apple apple;

    public void setName(String name) { this.name = name; }
    public void setApple(Apple apple) { this.apple = apple; }   // 容器把 sweetApple Bean 注入进来
}
```

### 3.3 代码说明

- `<property name="title">` 中的 `name` 必须与 setter 方法名匹配（去掉 `set` 首字母小写），不是字段名。例如 `setTitle` 对应 `name="title"`。
- `value="19.8"` 是字符串，但 `price` 字段是 `double`，Spring 自动做类型转换（用 `PropertyEditor` / `ConversionService`）。
- `ref="sweetApple"` 必须指向**容器中已注册**的 Bean，否则启动报 `NoSuchBeanDefinitionException`。
- 注入顺序：容器先创建被依赖的 Bean（`sweetApple`），再创建依赖它的 Bean（`lily`），自动处理依赖顺序。

## 4. 相关 API / 语法 / 常用写法

### value 类型转换支持

- 基本类型：`int`、`double`、`boolean`、`long` 等及其包装类
- 字符串、字符
- 日期：需要自定义 `PropertyEditor` 或用 `<bean class="...DateFormat">`
- 枚举：直接写枚举值字符串

### ref 引用方式

```xml
<!-- 1. 简写：ref 属性 -->
<property name="apple" ref="sweetApple"/>

<!-- 2. 完整写法：嵌套 <ref> 标签 -->
<property name="apple">
    <ref bean="sweetApple"/>
</property>

<!-- 3. 内嵌匿名 Bean（不能在外部 ref） -->
<property name="apple">
    <bean class="com.imooc.spring.ioc.entity.Apple">
        <property name="title" value="红富士"/>
    </bean>
</property>
```

### 集合类型注入（Demo s04 的扩展）

```xml
<property name="rooms">
    <set>
        <value>2001-总裁办</value>
        <value>2003-总经理办公室</value>
    </set>
</property>
<property name="computers">
    <map>
        <entry key="dev-88172" value-ref="c1"/>
        <entry key="dev-88173">
            <bean class="...Computer">...</bean>
        </entry>
    </map>
</property>
<property name="info">
    <props>
        <prop key="phone">010-12345678</prop>
        <prop key="address">北京市</prop>
    </props>
</property>
```

集合类型对应：
- `<list>` → `List`
- `<set>` → `Set`
- `<map>` → `Map`
- `<props>` → `Properties`（key/value 都是 String）

## 5. 生产场景怎么用

- **Service 依赖 Dao**：`<property name="userDao" ref="userDao"/>`，最常见的分层装配。
- **配置注入**：`<property name="timeout" value="3000"/>` 把配置值注入到组件。
- **多数据源**：`<bean id="primaryDataSource">` + `<bean id="secondaryDataSource">`，业务 Bean 通过 `ref` 选择具体数据源。
- **集合式配置**：`<property name="interceptors">` 注入一组拦截器，框架按顺序调用。
- **占位符 + 外部配置**：`value="${jdbc.url}"` 配合 `<context:property-placeholder>` 读取 properties 文件。

## 6. 容易踩的坑

- **没有 setter 方法**：setter 注入失败，启动报错。`@Data` / 手写 setter 是必须的。
- **`name` 写错**：写成字段名而不是 setter 名，看似一样但 setter 名才是规范。例如字段 `xMLName`，setter 是 `setXMLName`，对应 `name="XMLName"`。
- **`ref` 指向不存在的 Bean**：启动期就抛 `NoSuchBeanDefinitionException`，提示 Bean 名错误。
- **循环依赖**：A 注入 B，B 又注入 A。setter 注入容器能解决（默认开启循环依赖），构造器注入则不能。
- **类型转换失败**：`value="abc"` 注给 `int` 字段会抛 `TypeMismatchException`。
- **集合元素重复**：`<set>` 里写两个相同 value 只保留一个（Set 去重特性）。

## 7. 这个 Demo 可以怎么补强

- 故意把 `<property name="title">` 改成 `name="Title"`，观察 setter 名匹配规则（应该匹配 `setTitle`，但 setter 是按 JavaBean 规范解析的）。
- 加一个 `Date birthday` 字段，演示如何注入日期类型。
- 引入 `<context:property-placeholder>` + `config.properties`，把 `value="红富士"` 改为 `value="${apple.title}"`。
- 演示 `<list>` 注入多个 Apple，让 Child 同时持有多个苹果。
- 加 setter 注入和构造器注入的对比示例。

## 8. 一句话总结

XML 依赖注入两件套：`value` 注静态值（自动转类型），`ref` 注 Bean 引用；底层就是反射调 setter。集合用 `<list>/<set>/<map>/<props>` 表达。
