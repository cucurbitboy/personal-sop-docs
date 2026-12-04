---
firstRecorded: 2026-11-23
---

# 访问修饰符：private / 默认 / protected / public

## 1. 这个知识点是什么

Java 四种访问修饰符用来控制"**谁能看见、谁能访问**"类、属性、方法、构造。范围从严到宽：

| 修饰符 | 本类 | 同包 | 跨包子类 | 跨包非子类 |
| ------ | :--: | :--: | :------: | :--------: |
| `private` | ✅ | ❌ | ❌ | ❌ |
| 默认（不写，包级私有） | ✅ | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ✅（继承体系内） | ❌ |
| `public` | ✅ | ✅ | ✅ | ✅ |

- **顶层类**只能是 `public` 或默认两种。
- **嵌套类和成员**可以用全部四种。

## 2. Demo 想表达什么

`继承/AnimalProj/src/com/imooc/animal/Animal.java` 在注释里明确列出了这四种修饰符的可见范围，并把三个属性分别设成：

```java
private String name = "妮妮";  // 只有 Animal 自己可见
protected int month;           // 子类 + 同包可见
String species = "动物";       // 默认：同包可见
public final static int temp = 12;  // 任意位置都可见
```

`Cat`、`Dog` 是同包子类，所以能直接访问 `species`、`month`，但看不到 `name`；而跨包的 `Test` 类只能通过 `get/set` 访问 `name`。教学目标：通过实操让规则刻进肌肉记忆。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class Animal {
    private String name;         // 1) 本类内才能 this.name
    protected int month;         // 2) 子类可以 super.month / this.month
    String species;              // 3) 默认修饰符，同包就能访问
    public static int st2 = 23;  // 4) 所有代码都能看到

    public String getName() { return name; }  // 外部只能通过这里拿到 name
}
```

```java
public class Dog extends Animal {
    public void sleep() {
        super.species = "犬科";        // ✅ 默认 + 同包 → 合法
        System.out.println(this.getMonth()); // month 是 protected，子类可见
        // this.name = "旺财";        // ❌ private，子类看不到
    }
}
```

### 3.2 代码说明

- `private` 字段能在 `getName()` 里访问，是因为 `getName()` 本身就定义在 `Animal` 类里，没跨出去。
- `protected int month;` 让 **子类**（无论是否同包）都能 `this.month`，这是 `protected` 相比默认修饰符的关键差异。
- `String species;` 是默认修饰符，只有同包可见：`Dog` 在同包里所以能 `super.species = "犬科"`；如果 `Dog` 挪到另一个包，这一行就挂了。
- `public static int temp = 12;` 搭配 `final` 变成常量，任何地方都可以 `Animal.temp` 直接引用。

## 4. 相关 API / 语法 / 常用写法

- **最小暴露原则**：属性默认 `private`，方法默认 `public`，模板方法里 `protected`。
- 给开源库设计 API 时，一旦对外放 `public`，后续就要承担**二进制兼容**的历史包袱，因此控制"暴露面积"极其关键。
- JDK 里的典型示例：`AbstractList.removeRange(int, int)` 是 `protected`，只给子类调用；`ArrayList.elementData` 是包级可见，供 `Arrays.asList` 等友元使用。
- `sealed class`（JDK 17+）可以精确限制允许继承的子类名单，比 `public` 粒度更细，是对访问修饰符的补充。

## 5. 生产场景怎么用

- **Spring 组件内部方法**：业务入口 `public`，内部辅助方法 `private`。便于阅读、便于 Mock。
- **DTO / Entity 字段**：`private` + `public` getter/setter，已经是行业默认写法。
- **模板方法 / 扩展点**：`protected abstract doSomething();`，只允许子类重写。
- **Spring 自动装配的 `@Autowired` 字段**：可以 `private`，Spring 通过反射赋值不受修饰符限制。
- **包级工具**：`package com.xx.internal; class InternalHelper { ... }` 不加 public，只在本包流转，模拟 C# 的 `internal`。
- **测试 hook**：给某些难测的私有方法提升到包级可见（同包放测试类），避免暴露给无关模块。

## 6. 容易踩的坑

- `protected` **不是**"子类专属"：它对**同包任意类**都开放。真想"仅子类可见"，需要借助 `sealed class` 或"包隔离"。
- `private` 字段在**同一个类的不同对象之间是可以互访的**：`other.name`（只要当前代码写在同一个类里）是合法的。跟直觉不同。
- 认为"写了 `public` 就更好用"。公开的越多，未来重构空间越小。OpenAPI 和普通工具类都建议默认收紧。
- 接口（`interface`）里的方法在 JDK 9 之前**必须**是 `public`，即便你写了其他修饰符也会被编译器强制改回 `public`。JDK 9 之后可以有 `private` 方法，但仍不允许 `protected`。
- 跨包子类调用父类 `protected` 方法，必须**通过子类对象**（`this.method()` 或 `super.method()`），不能 `new 父类().protectedMethod()`。

## 7. 这个 Demo 可以怎么补强

- 在另一个包里写一个 `com.imooc.other.Wolf extends Animal`，尝试访问 `species`、`month`、`name`，逐一感受差异。
- 把 `name` 改成 `protected`，在 `Cat` 和 `Dog` 里直接赋值，对比 `private` 时的编译报错。
- 用 IntelliJ IDEA 的 "Analyze → Inspect Code" 做一次"降低可见性"审计，体验真实项目里最小暴露的价值。
- 加一个 `@VisibleForTesting`（或自定义注解）约束那些"本该 `private`、只为测试放开"的方法。

## 8. 一句话总结

先默认 `private`，再按需放宽；`protected` ≠ 仅子类可见，它还覆盖同包；权限越小，代码越稳。
