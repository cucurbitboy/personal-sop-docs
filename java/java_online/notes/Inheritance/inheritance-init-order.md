---
firstRecorded: 2026-11-23
---

# 父子类对象初始化顺序

## 1. 这个知识点是什么

当存在继承关系时，`new 子类()` 的初始化过程遵循严格顺序：

```text
1. 父类静态属性 + 父类静态代码块（按源码顺序，只执行一次）
2. 子类静态属性 + 子类静态代码块（按源码顺序，只执行一次）
3. 父类非静态属性 + 父类构造代码块（按源码顺序）
4. 父类构造方法
5. 子类非静态属性 + 子类构造代码块（按源码顺序）
6. 子类构造方法
```

核心原则：**静态先于实例，父类先于子类，属性/代码块先于构造方法**。

## 2. Demo 想表达什么

`继承/AnimalProj` 的 `Animal`（父类）和 `Cat`（子类）各自包含静态代码块、构造代码块和构造方法，并在每个位置打印标识。`TestTwo.java` 执行 `new Cat("花花", 2)` 后观察控制台输出顺序。

预期输出：
```text
我是父类的静态代码块
我是子类的静态代码块
我是父类的构造代码块
我是父类的带参构造方法
我是子类的构造代码块
我是子类的带参构造方法
```

## 3. 核心代码解析

### 3.1 关键代码

```java
// 父类 Animal
public class Animal {
    public static int st2 = 23;
    private static int st1 = 22;

    static { System.out.println("我是父类的静态代码块"); }
    { System.out.println("我是父类的构造代码块"); }

    public Animal() {
        month = 2;
        System.out.println("我是父类的无参构造方法");
    }
    public Animal(String name, int month) {
        this.name = name;
        this.month = month;
        System.out.println("我是父类的带参构造方法");
    }
}

// 子类 Cat
public class Cat extends Animal {
    public static int st3 = 44;

    static { System.out.println("我是子类的静态代码块"); }
    { System.out.println("我是子类的构造代码块"); }

    public Cat() { System.out.println("我是子类的无参构造方法"); }
    public Cat(String name, int month) {
        super(name, month);  // 调用父类带参构造
        System.out.println("我是子类的带参构造方法");
    }
}
```

### 3.2 代码说明

- 类加载阶段：JVM 先加载 `Animal`（父类），执行其静态属性赋值和静态代码块；再加载 `Cat`（子类），执行子类的静态部分。**整个 JVM 生命周期只执行一次**。
- 对象创建阶段：`new Cat("花花", 2)` 触发实例化流程：
  1. 先执行父类的构造代码块 → 父类构造方法（`super(name, month)` 指定了带参版本）。
  2. 再执行子类的构造代码块 → 子类构造方法体。
- 如果第二次 `new Cat()`，静态部分**不再执行**，只重复实例化阶段。
- `Cat(String, int)` 里的 `super(name, month)` 跳过了父类无参构造，直接走带参构造。

## 4. 相关 API / 语法 / 常用写法

- 静态属性和静态代码块的执行顺序**取决于源码中的书写顺序**，不是"先属性后代码块"。
- 构造代码块和实例属性初始化同理，按源码顺序交替执行。
- `final static` 常量如果是编译期常量（字面量），在编译阶段就内联了，不参与运行期初始化。
- 类加载时机：首次 `new`、首次访问静态成员、`Class.forName()`、子类加载触发父类加载。

## 5. 生产场景怎么用

- **理解 Spring Bean 初始化**：`@PostConstruct` 在构造方法之后执行，相当于"构造代码块的升级版"。
- **单例模式的线程安全**：静态内部类实现的单例利用了"类加载只执行一次"的保证。
- **ORM 框架实体**：MyBatis/JPA 通过反射调用无参构造创建对象，如果构造里有副作用（打印、计数），要注意被框架多次触发。
- **调试启动顺序问题**：当 Spring 容器启动报错时，理解"父类先于子类初始化"有助于定位是哪一层的静态初始化出了问题。
- **避免静态初始化死锁**：A 的静态块里引用 B，B 的静态块里引用 A，两个线程同时触发会死锁。

## 6. 容易踩的坑

- **以为静态代码块每次 `new` 都执行**：不会，只在类首次加载时执行一次。
- **以为子类静态先于父类**：永远是父类静态 → 子类静态。
- **构造代码块 vs 构造方法的顺序**：构造代码块**先于**构造方法体执行，但**晚于** `super()` 调用。
- **在父类构造里调用被子类重写的方法**：此时子类的实例属性还没初始化，可能拿到 `null` 或 `0`。这是经典的"构造期多态陷阱"。
  ```java
  class Parent {
      Parent() { init(); }  // 调用的是子类的 init()
      void init() {}
  }
  class Child extends Parent {
      private String name = "hello";
      @Override void init() {
          System.out.println(name);  // 输出 null！因为子类属性还没赋值
      }
  }
  ```
- **静态代码块里抛异常**：会导致 `ExceptionInInitializerError`，该类永远无法使用。

## 7. 这个 Demo 可以怎么补强

- 在 `TestTwo` 里连续 `new Cat()` 两次，观察第二次静态部分不再执行。
- 在父类构造里调用一个被子类重写的方法，演示"构造期多态陷阱"。
- 加一个 `Dog extends Animal`，在同一个 main 里先 `new Cat()` 再 `new Dog()`，观察父类静态只执行一次。
- 把静态属性和静态代码块的顺序调换，验证"按源码顺序执行"。
- 加 `@PostConstruct` 注解方法（需要 Spring 容器），对比它和构造代码块的执行时机。

## 8. 一句话总结

`new 子类()` 的初始化铁律：静态先于实例、父先于子、代码块先于构造方法；静态只跑一次，实例每次 `new` 都跑。
