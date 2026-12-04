---
firstRecorded: 2026-11-23
---

# 构造方法与 this 关键字

## 1. 这个知识点是什么

- **构造方法**：类名相同、无返回值（连 `void` 都不写）的特殊方法，在 `new` 对象时自动调用，负责"初始化一个刚出生的对象"。
- **this**：指向"正在执行该方法/构造的这一个对象"的引用。
  - `this.xxx`：访问当前对象的成员，常用于解决形参和属性重名。
  - `this(...)`：在一个构造方法里调用同类的另一个构造方法，必须写在构造方法**第一行**。

## 2. Demo 想表达什么

`面向对象/ObjectProj` 的 `Cat` 类提供了三个构造方法（无参、单参、四参），并在四参构造里通过 `this()` 复用了无参构造。教学目标：

- 区分"构造方法"和"普通方法"。
- 理解构造方法重载以及 `this()` 构造委托。
- 明白 `this.name = name;` 为什么能解决参数和属性同名的问题。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class Cat {
    String name;
    int month;
    double weight;
    String species;

    public Cat() {
        System.out.println("我是无参构造方法");
    }

    public Cat(String name) {
        System.out.println("我是带参构造方法");
    }

    public Cat(String name, int month, double weight, String species) {
        this();                       // 先调用本类无参构造
        this.name = name;             // this.属性 = 形参
        this.month = month;
        this.weight = weight;
        this.species = species;
    }
}
```

### 3.2 代码说明

- 没有任何构造方法时，编译器自动送一个无参构造；一旦显式写了任何构造，默认那个就没有了。
- 四参构造里 `this()` 先执行无参构造的逻辑（打印一行日志），再继续赋值。
- 形参名和属性名都叫 `name`，如果直接写 `name = name`，左右两边都指向形参，属性永远不会被赋值。`this.name` 明确"要赋给当前对象的 name"。
- `CatTest` 里 `new Cat("花花", 2, 1000, "英国短毛猫")` 会按参数列表匹配到四参构造。

## 4. 相关 API / 语法 / 常用写法

- 无参构造：`public Cat() { ... }`
- 带参构造：`public Cat(参数列表) { ... }`
- 构造委托：`this(参数)` 必须是构造方法有效代码的第一行。
- `this` 还可以作为引用被返回（Builder / 链式调用），例如 `return this;`。
- `this` 不能出现在 `static` 方法里，因为 `static` 方法不依附于任何具体对象。

## 5. 生产场景怎么用

- **不可变对象**：全参构造 + 所有属性 `private final`，如 `BigDecimal`、值对象 VO。
- **Spring 构造器注入**：`@Autowired` 加在构造方法上（4.x 之后可省略），显式声明依赖，便于写单元测试。
- **Builder 模式**：私有构造 + 内部 `Builder.build()` 调用构造方法，Lombok `@Builder` 本质就是它。
- **Jackson / Fastjson 反序列化**：默认调用无参构造，再逐个 `setXxx` 赋值；如果没有无参构造要走 `@JsonCreator`。
- **MyBatis / JPA 映射实体**：也需要无参构造，底层通过反射实例化后再填充字段。

## 6. 容易踩的坑

- 给构造方法写了返回值（例如 `public void Cat()`）就不再是构造方法，而是一个"恰好叫 Cat"的普通方法，`new` 不会调用它。
- `this()` 和 `super()` **只能二选一**，且都必须位于第一行；想让子类构造既调本类又调父类是做不到的。
- 把重对象放到构造里（网络、DB 调用）会让 `new` 行为变慢且难测试，常见反模式。
- Spring 单例 Bean 里的构造逻辑只在启动时跑一次，**不要**把业务初始化塞进去。

## 7. 这个 Demo 可以怎么补强

- 加一个 `public Cat(String name, int month)` 重载，演示"多个构造 + 参数校验"。
- 把 `this.month = month;` 之前加一段 `if (month < 0) throw new IllegalArgumentException(...)`，说明构造里做**入参合法性检查**的价值。
- 演示 `Objects.requireNonNull(name, "name must not be null")` 的现代写法。
- 引入 Lombok 的 `@NoArgsConstructor` / `@AllArgsConstructor` 作为生产替代。

## 8. 一句话总结

构造方法负责"把对象立起来"，`this` 负责"指清楚我自己"；`this.xx` 解决同名冲突，`this()` 完成构造之间的委托。
