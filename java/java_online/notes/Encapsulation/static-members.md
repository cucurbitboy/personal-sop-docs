---
firstRecorded: 2026-11-23
---

# 静态成员（static 属性与 static 方法）

## 1. 这个知识点是什么

- `static` 表示"**属于类，不属于对象**"。一个类无论创建多少对象，静态成员只有一份。
- **静态属性（类属性）**：所有对象共享，常用于计数、常量、全局配置。
- **静态方法（类方法）**：不依附于对象，可以直接 `类名.方法()` 调用。工具类 99% 的方法都是静态的。
- 静态方法里**不能直接访问非静态成员**，也**不能用 `this` / `super`**——因为调用时可能还没有任何对象存在。

## 2. Demo 想表达什么

`封装/src/com/imooc/animal/Cat` 提供了：

- 静态属性 `public static int price;` 表示售价（所有猫统一价）。
- 静态方法 `public static void eat()`，里面故意演示了几种常见限制：
  - 静态方法中直接调用 `run()` 这种非静态方法会报错；要先 `new Cat()`。
  - 静态方法里不能写 `this.name = ...`。
  - 静态方法里可以直接访问静态属性 `price`。

教学目标：让学习者亲手踩一遍"静态 vs 非静态"的访问边界。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class Cat {
    private String name;
    private int month;

    public static int price;          // 静态属性

    public void run() {               // 非静态方法
        eat();                        // 等价于 Cat.eat()
        this.name = "妞妞";
        this.price = 20;              // 合法但不建议：静态属性应通过类名访问
        System.out.println("售价是" + Cat.price + "的" + this.name + "快跑");
    }

    public static void eat() {        // 静态方法
        // this.name = "小胖";        // ❌ 静态方法里不能用 this
        Cat temp = new Cat();
        temp.run();                   // ✅ 通过对象访问非静态成员
        price = 1500;                 // ✅ 直接访问静态属性
        System.out.println("小猫吃鱼");
    }
}
```

### 3.2 代码说明

- `Cat.price = 3000;` 和 `one.price = 2000;` 都能编译通过，但后者是误导写法：它看起来像"改某一只猫的售价"，其实全猫共享。
- `eat()` 因为是静态的，可以写成 `Cat.eat()`；在本类里也能省略类名直接写 `eat()`。
- 非静态方法 `run()` 内部调用静态 `eat()` 完全合法——反向受限，正向不受限。
- 要在静态方法里操作非静态成员，必须**显式持有一个对象引用**（如 `Cat temp = new Cat();`）。

## 4. 相关 API / 语法 / 常用写法

- 静态常量：`public static final int MAX = 100;`（大写+下划线命名）。
- 静态工厂方法：`List.of(...)`、`Optional.of(...)`、`LocalDate.now()`——JDK 大量使用。
- 工具类固定写法：`private` 构造 + 全部 `public static` 方法，例如 `Collections`、`Arrays`、`StringUtils`。
- JDK 8+ 的 **接口静态方法**：`interface X { static X empty() {...} }`。
- 静态导入：`import static java.lang.Math.*;` 允许直接写 `sqrt(4)`。

## 5. 生产场景怎么用

- **常量集中**：`OrderStatus.PAID = 1`、`Constants.DEFAULT_PAGE_SIZE = 20`。
- **工具类**：`StringUtils.isBlank(s)`、`CollectionUtils.isEmpty(list)`、`DateUtils.format(date)`。
- **单例访问点**：`Singleton.getInstance()` 是典型静态方法。
- **全局计数器 / ID 生成**：`static AtomicLong counter = new AtomicLong();`。
- **全局缓存**：`static final Map<String, User> CACHE = new ConcurrentHashMap<>();`（注意并发与内存问题）。
- **Logger 实例**：`private static final Logger log = LoggerFactory.getLogger(XxxService.class);`——每个类一个、共享。

## 6. 容易踩的坑

- **用对象引用访问静态属性**（`one.price`）编译器会警告，逻辑上也误导读者。**统一用 `类名.成员`**。
- 静态成员对**所有对象共享**，写入时要小心线程安全。多线程并发修改 `static int` 会丢更新，需要 `AtomicInteger` 或同步。
- `static` 变量生命周期跟随类加载器。一旦塞大对象进去又不释放，会造成**内存泄漏**，在有热部署的容器（Tomcat）里尤其常见。
- 单元测试里 `static` 状态很难 mock，强业务耦合的代码应优先放实例方法，而不是写一堆 `static`。
- `static` 方法**不能被重写**，只会被"隐藏"（同名静态方法各自归属各自的类），这和多态的直觉不同。

## 7. 这个 Demo 可以怎么补强

- 新增 `public static final String SPECIES = "cat";` 展示"常量的正确写法"。
- 把 `price` 改成 `private static` + `public static getPrice / setPrice`，演示静态属性同样应该封装。
- 用 `AtomicLong idGenerator` 做一个线程安全的自增 ID，展示 `static` 的典型现代用法。
- 补一个 `static` 工厂方法 `public static Cat of(String name)` 对照构造方法。

## 8. 一句话总结

`static` 决定"归类还是归对象"；静态成员一份，全局共享；能写成工具或常量就别挂在对象上，能解耦就别滥用全局。
