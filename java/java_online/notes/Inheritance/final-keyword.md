---
firstRecorded: 2026-11-23
---

# final 关键字：类 / 方法 / 变量

## 1. 这个知识点是什么

`final` 表示"**最终、不可再变**"，用在三个位置含义不同：

| 用法 | 含义 | 常见场景 |
| ---- | ---- | -------- |
| `final class` | 该类不能被继承 | 确保不变性（`String`、`Integer`）、关键类型安全 |
| `final 方法` | 该方法不能被子类重写 | 父类锁住核心逻辑，只允许扩展钩子 |
| `final 变量` | 常量/只读引用，赋值后不可再改 | 常量、线程安全、lambda 捕获 |

> 注意：`final` 引用**锁的是引用本身**，不锁被引用对象的内部状态。`final List<String> list` 仍然可以 `list.add(...)`。

## 2. Demo 想表达什么

`继承/AnimalProj/src/com/imooc/animal/Animal.java` 顶部注释详细说明了三种 `final` 用法，并给出了：

```java
public final static int temp = 12;
```

作为一个"**常量字段**"写法的示范。Demo 的意图是让学习者：

- 对比 `final` 修饰的字段 vs 普通字段，理解 `static final` 作为常量的本质。
- 思考"为什么 `final` 字段必须在对象出生前就赋值"。
- 结合子类去尝试重写 `final` 方法 / 继承 `final` 类，亲身体验编译器的拒绝。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class Animal {
    // final 常量：可以在定义处、构造方法或构造代码块中赋值（只能赋一次）
    public final static int temp = 12;

    // 想尝试在 getName 里改它会立即报错：
    //   this.temp = 22;  // ❌ cannot assign a value to final variable
    public String getName() {
        return name;
    }
}
```

### 3.2 代码说明

- `public final static int temp = 12;` 组合：`public` 任何地方可见、`static` 属于类共享、`final` 不可改。这就是 Java 里**常量**的标准写法。
- 如果只写 `final` 不写 `static`，则每个对象各自拥有一份不可变的副本，构造方法里必须完成赋值：
  ```java
  private final String id;
  public User(String id) { this.id = id; }
  ```
- Demo 注释提到："`final 方法`：该方法不允许被子类重写，但是可以正常被子类继承使用"——这句话是精确的。`final` 方法照样能被继承、被调用，只是不能被 `@Override`。
- "`final class` 没有子类"的典型例子是 `String`：任何人都不能写 `class MyString extends String {}`，从根上防止了"我继承了 String 然后重写 `hashCode` 把缓存全搞乱"的安全问题。

## 4. 相关 API / 语法 / 常用写法

- `public static final TYPE NAME = ...;` —— 常量定义套路，全大写 + 下划线命名。
- `private final 字段` —— 构造方法里赋值，保证对象创建后状态不变（典型：Record、值对象）。
- 方法形参 `final`：`public void f(final int x) { ... }`，防止方法内重新赋值，可读性更好；JDK 8+ lambda 捕获的外部变量**必须是事实上 final（effectively final）**。
- `try-with-resources` 的资源变量也隐式是 `final`，编译器不允许你中途重新赋值。
- JDK 8 的 `Collections.unmodifiableList`、JDK 9 的 `List.of(...)` 是"**对象级**不可变"的补充。
- `final class` 常与 "值对象"、"工具类" 搭配：`final class Pair<L, R> { ... }`、`public final class StringUtils { ... }`。

## 5. 生产场景怎么用

- **常量集中**：`public static final int TIMEOUT = 3000;`，放在 `Constants` 类或枚举里。
- **不可变对象**：`public final class Money { private final BigDecimal amount; private final String currency; ... }`，天然线程安全。
- **Logger 字段**：`private static final Logger log = LoggerFactory.getLogger(XxxService.class);` 几乎所有规范都写 `static final`。
- **DTO 构造后不应更改**：Record / `@Value` / 全字段 `final` + 构造注入，配合 Jackson 反序列化。
- **锁对象**：`private final Object lock = new Object();`，保证锁引用不会在运行期被换掉，避免死锁诡异问题。
- **模板方法父类锁定骨架**：`public final void process()` 里调用 `protected abstract doStep()`，防止子类篡改流程。
- **JDK 17 `sealed` + `final`**：`sealed` 限制谁能继承，末端子类用 `final`/`non-sealed` 收尾，构建严格的类型层级。

## 6. 容易踩的坑

- **`final` 不等于不可变**：`final List<String> names = new ArrayList<>(); names.add("a");` 完全合法。想要真正不可变，要么用 `List.of(...)`，要么手动 `Collections.unmodifiableList`。
- **`final` 字段必须有明确赋值**：定义时、构造代码块或构造方法三选一；任何一条路径走完后没赋值会编译失败。
- **`final` 参数的作用有限**：它防止的是"在方法里换引用"，但形参本就是局部变量；有些团队嫌它冗余，在约定里不强制。
- **过度使用 `final class`**：对自家业务类全部加 `final` 会阻塞合理的扩展与 Mock。开源类库里 `final` 多见于值对象，而业务类更克制。
- **和 Lombok 冲突**：`@Data` 不为 `final` 字段生成 setter，但会生成 getter；如果搭 `@NoArgsConstructor` 会要求 `final` 字段默认值——注意组合使用时的语义。
- **反射可以绕过 `final`**：借助 `Field.setAccessible(true)` 技术上能改 `final` 字段，但 JVM 已强化限制（模块化、`--illegal-access`），生产代码不要依赖。

## 7. 这个 Demo 可以怎么补强

- 给 `Animal` 加一个 `public final void commonLog()`，在 `Dog` 中尝试重写它，观察编译器的拒绝。
- 声明 `public final class FinalAnimal extends Animal`，再在另一个类里 `class X extends FinalAnimal`，看错误信息。
- 加一段 `private final List<String> tags = new ArrayList<>();`，演示"final 引用 + 可变集合"的陷阱。
- 尝试用 `List.of("a","b")` 得到真正不可变的集合，对比 `add` 时的 `UnsupportedOperationException`。

## 8. 一句话总结

`final` 把"能不能再改 / 再继承 / 再重写"锁死在编译期：常量写 `static final`，稳定值写 `private final`，防止误扩展写 `final class/method`；但它锁的是引用，不是对象的内部状态。
