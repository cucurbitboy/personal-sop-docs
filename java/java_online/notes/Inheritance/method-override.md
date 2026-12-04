---
firstRecorded: 2026-11-23
---

# 方法重写（Override）与"重写 vs 重载"对比

## 1. 这个知识点是什么

- **方法重写（Override）**：子类用**相同签名**替换从父类继承来的方法，改变行为。这是**运行期**多态的核心。
- **方法重载（Overload）**：同一个类里方法名相同、参数列表不同的多个方法。是**编译期**多态。
- 两者形式相近、本质截然不同，面试高频考点。

## 2. Demo 想表达什么

`继承/AnimalProj/src/com/imooc/animal/Dog.java` 里明确用注释写了重载与重写的规则，并示范了：

- `Dog.eat()` `@Override` 父类的 `eat()`。
- `Dog.eat(String month)` 与父类的 `eat(String name)` 是"参数列表相同但参数名不同"的情况——仍然构成**重写**（参数名不影响签名）。
- 注释里列了一串故意错的 `sleep` 重载想让读者亲手判断哪几个合法。
- `Dog.jump()` 返回 `Cat`（`Cat extends Animal`），与父类 `Animal.jump()` 返回 `Animal` 构成"**协变返回类型**"，也是重写允许的特殊情况。

## 3. 核心代码解析

### 3.1 关键代码

```java
// 父类
public class Animal {
    public void eat() {
        System.out.println(this.getName() + "在吃东西");
    }
    public void eat(String name) {
        System.out.println(name + "在吃东西");
    }
    public Animal jump() {
        System.out.println("动物跳跃是一种本能");
        return new Animal();
    }
}

// 子类
public class Dog extends Animal {
    @Override
    public void eat() {              // 重写无参 eat：签名一致
        super.eat();
    }

    public void eat(String month) {  // 与父类 eat(String name) 参数名不同但签名相同 → 重写
        System.out.println(month + "最近没有食欲~~");
    }

    public Cat jump() {              // 协变返回：Cat 是 Animal 的子类
        System.out.println("狗狗是助跑式跳跃~");
        return new Cat();
    }
}
```

### 3.2 代码说明

- `@Override` 不是必须的，但**强烈推荐加上**。一旦父类方法签名改了，子类会立即编译报错而不是"你以为重写了其实没有"。
- `eat(String month)` 与 `eat(String name)` 参数名不同，但**签名只看类型和顺序**，所以它们是同一个方法——构成重写。
- `Dog.jump()` 返回类型从 `Animal` 换成了子类 `Cat`，JDK 5+ 支持这种**协变返回类型**；但基本类型和 `void` 不允许，必须原样一致。
- 运行期多态：写 `Animal a = new Dog(); a.eat();` 会调用 `Dog.eat()`，这就是**动态分派**。Demo 没跑这一步，自己补上更直观。

### 3.3 重写 vs 重载对比表

| 维度 | 重写（Override） | 重载（Overload） |
| ---- | ---------------- | ---------------- |
| 发生位置 | 父子类之间 | 同一个类内（含继承来的方法） |
| 方法名 | 必须相同 | 必须相同 |
| 参数列表 | **必须相同** | **必须不同**（类型/数量/顺序） |
| 返回值 | 相同或为其子类（协变） | 任意 |
| 访问修饰符 | 子类 ≥ 父类（不能收紧） | 任意 |
| 异常 | 子类不能抛**新的受检异常**或范围更大的受检异常 | 任意 |
| 绑定时机 | 运行期（动态绑定） | 编译期（静态绑定） |
| 是否触发多态 | 是 | 否 |

## 4. 相关 API / 语法 / 常用写法

- `@Override` 注解：标记"我在重写"，编译器校验。
- 不允许重写的方法：`private`（子类根本看不到）、`static`（可被同名隐藏但不叫重写）、`final`（明令禁止）。
- 受检异常约束：`Override` 的子类方法不能抛出父类方法没声明的受检异常。例如父类声明 `throws IOException`，子类最多抛 `IOException` 或其子类，不能再抛 `Exception`。
- JDK 的典型重写：`Object.equals` / `Object.hashCode` / `Object.toString` 几乎每个业务类都要重写一次。

## 5. 生产场景怎么用

- **实体类**：重写 `equals` / `hashCode` 来支持集合去重、Set/Map 作为 key；重写 `toString` 方便日志打印（Lombok `@EqualsAndHashCode`、`@ToString`）。
- **Spring Bean**：`@PostConstruct` 的初始化方法、`InitializingBean#afterPropertiesSet`、`DisposableBean#destroy` 都是重写。
- **异常体系**：`RuntimeException` 子类常重写 `getMessage()`、`fillInStackTrace()`。
- **模板方法**：父类定义 `process()` 的骨架，里面调用 `protected abstract doStep();`，子类通过**重写** `doStep` 填血。
- **Comparator / Comparable**：重写 `compareTo(T)` / `compare(T, T)` 控制排序规则。
- **ThreadLocal 的 `initialValue()`**：常见于给每个线程预置初始值。

## 6. 容易踩的坑

- 把形参类型换掉以为是"加强版重写"，实际上是**重载**。调用父类引用时完全不会走你的新方法。
- 子类把 `public` 方法改成 `protected` 甚至 `private`——**访问权限不能收紧**，编译直接失败。
- 静态方法"看起来被重写了"其实是**隐藏（hide）**，调用时按引用的静态类型走，不走多态。
- 重写 `equals` 不同时重写 `hashCode`，会导致放进 `HashMap/HashSet` 后查不到，经典 bug。
- 泛型 + 重写出现"桥接方法"时（例如 `Comparable<T>`），重写签名必须指定具体 `T`，否则走的是编译器合成方法。

## 7. 这个 Demo 可以怎么补强

- 加一行 `Animal a = new Dog(); a.eat();` 观察运行期调用的是子类实现，多态才成立。
- 在 `Dog` 里故意写一个 `protected void eat()` 让编译报错，理解"访问权限不能降低"。
- 把 `Dog.jump()` 的返回类型改回 `Animal`、再改成 `Object`，分别看结果，体会协变返回的边界。
- 补重写 `equals` / `hashCode` / `toString` 三件套，看看 JDK 类库里的对象是如何支持集合/日志的。

## 8. 一句话总结

重写看"运行期换实现"，重载看"编译期挑方法"；别被同名迷惑，看参数列表、看继承链、看 `@Override` 就能一眼分辨。
