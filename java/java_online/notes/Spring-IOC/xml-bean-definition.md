---
firstRecorded: 2026-11-23
---

# XML 配置：Bean 定义与四种实例化方式

## 1. 这个知识点是什么

XML 配置是 Spring 最基础、表达最完整的配置形式。每个 `<bean>` 标签就是告诉容器"请按以下规格 new 一个对象，叫这个名字，放进容器里"。

实例化对象的四种方式：
1. **默认构造方法**：`<bean id="..." class="..."/>`，最常用。
2. **带参构造方法**：`<constructor-arg>` 指定参数。
3. **静态工厂方法**：`factory-method` 指向静态方法，类即工厂。
4. **实例工厂方法**：先创建工厂 Bean，再用 `factory-bean` + `factory-method` 创建目标对象。

## 2. Demo 想表达什么

`s02` 集中演示了上述四种实例化方式：

- `apple1`：默认无参构造。
- `apple2` / `apple3`：带参构造（按 `name` 或 `index`）。
- `apple4`：通过静态工厂 `AppleStaticFactory.createSweetApple()` 创建。
- `apple5`：通过实例工厂 `AppleFactoryInstance.createSweetApple()` 创建。

教学目标：理解 Spring 实例化对象的灵活性，遇到第三方 SDK 没有公开构造方法时也能纳入容器管理。

## 3. 核心代码解析

### 3.1 四种实例化方式

```xml
<!-- 1. 默认构造方法（最常见） -->
<bean id="apple1" class="com.imooc.spring.ioc.entity.Apple"/>

<!-- 2. 带参构造方法（按参数名） -->
<bean id="apple2" class="com.imooc.spring.ioc.entity.Apple">
    <constructor-arg name="title" value="红富士"/>
    <constructor-arg name="color" value="红色"/>
    <constructor-arg name="origin" value="欧洲"/>
</bean>

<!-- 2'. 带参构造方法（按位置索引） -->
<bean id="apple3" class="com.imooc.spring.ioc.entity.Apple">
    <constructor-arg index="0" value="红富士"/>
    <constructor-arg index="1" value="欧洲"/>
    <constructor-arg index="2" value="红色"/>
</bean>

<!-- 3. 静态工厂方法：class=工厂类，factory-method=静态方法名 -->
<bean id="apple4"
      class="com.imooc.spring.ioc.factory.AppleStaticFactory"
      factory-method="createSweetApple"/>

<!-- 4. 实例工厂方法：先创建工厂 Bean，再调用其实例方法 -->
<bean id="factoryInstance"
      class="com.imooc.spring.ioc.factory.AppleFactoryInstance"/>
<bean id="apple5"
      factory-bean="factoryInstance"
      factory-method="createSweetApple"/>
```

### 3.2 工厂类示例

```java
// 静态工厂
public class AppleStaticFactory {
    public static Apple createSweetApple() {
        Apple apple = new Apple();
        apple.setTitle("红富士");
        apple.setOrigin("欧洲");
        apple.setColor("红色");
        return apple;
    }
}

// 实例工厂
public class AppleFactoryInstance {
    public Apple createSweetApple() {   // 注意：非 static
        Apple apple = new Apple();
        apple.setTitle("红富士");
        apple.setOrigin("欧洲");
        apple.setColor("红色");
        return apple;
    }
}
```

### 3.3 代码说明

- 默认构造方式要求类必须有 `public` 无参构造，否则启动报错。
- `<constructor-arg>` 可按 `name`（推荐，可读性好）或 `index`（参数位置）指定，不能混用。
- 静态工厂的 `class` 属性指向工厂类，但**容器最终管理的是返回值**（Apple 对象），不是工厂本身。
- 实例工厂需要**先**实例化工厂 Bean（`factoryInstance`），再调用其方法创建目标对象。
- `id` 属性是 Bean 在容器中的唯一标识，`name` 是 `id` 的别名（可以多个，用逗号分隔）。

## 4. 相关 API / 语法 / 常用写法

### `<bean>` 常见属性

| 属性 | 含义 |
| ---- | ---- |
| `id` / `name` | Bean 唯一标识 |
| `class` | 全限定类名（默认构造）或工厂类名（factory-method） |
| `scope` | 作用域：`singleton`（默认）/ `prototype` / `request` / `session` |
| `init-method` | Bean 初始化后调用的方法 |
| `destroy-method` | 容器关闭前调用的方法 |
| `lazy-init` | 是否懒加载（首次 `getBean` 时才创建） |
| `factory-method` | 工厂方法名（静态或实例） |
| `factory-bean` | 实例工厂的 Bean ID |

### 取 Bean 的几种方式

```java
context.getBean("apple1");                    // 按 id（返回 Object）
context.getBean("apple1", Apple.class);       // 按 id + 类型（推荐）
context.getBean(Apple.class);                 // 按类型（容器中需唯一）
```

## 5. 生产场景怎么用

- **DataSource**：连接池一般通过工厂方法创建，例如 `DruidDataSourceFactory.createDataSource(props)`。
- **MyBatis 集成**：`SqlSessionFactoryBean` 是典型的"实例工厂"模式，调用 `getObject()` 返回 `SqlSessionFactory`。
- **第三方 SDK 接入**：很多 SDK 提供 `XXXClient.builder().build()` 链式构造，用静态工厂方式声明为 Bean。
- **多数据源切换**：根据环境用不同工厂方法创建不同 DataSource。
- **遗留系统改造**：原有代码用工厂模式创建对象，引入 Spring 后用 `factory-bean` + `factory-method` 无缝接入。

## 6. 容易踩的坑

- **没有无参构造**：默认构造方式失败，要么补一个无参构造，要么改用 `<constructor-arg>`。
- **`<constructor-arg>` 顺序错乱**：用 `index` 时位置必须严格对应；建议用 `name`，前提是编译时保留参数名（`-parameters` 编译选项）。
- **id 重复**：同一 XML 中 `id` 必须唯一；多 XML 合并时也不能重名。
- **静态工厂 vs 实例工厂混淆**：静态工厂 `class` 是工厂类；实例工厂 `factory-bean` 才是工厂 Bean，`class` 不写。
- **`<bean>` 没 id 也没 name**：仍然能创建（容器内部生成名字），但 `getBean` 无法引用，多见于"嵌套 Bean"。

## 7. 这个 Demo 可以怎么补强

- 加一个 `<bean scope="prototype">`，验证每次 `getBean` 是否返回新对象。
- 给 `Apple` 加 `init-method="init"` 和 `destroy-method="cleanup"`，观察生命周期回调。
- 用 `lazy-init="true"` + 启动期日志，验证懒加载效果。
- 引入 `<bean parent="...">` 演示 Bean 定义继承（属性复用）。
- 用 `c:` 命名空间简化 `<constructor-arg>`，对比 XML 简洁度。

## 8. 一句话总结

`<bean>` 是 IOC 容器的"对象图纸"；默认构造最常用，复杂创建逻辑走工厂方法；记住 `id`/`class` 必填，其他属性按需添加。
