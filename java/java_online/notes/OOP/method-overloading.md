---
firstRecorded: 2026-11-23
---

# 方法重载（Overload）

## 1. 这个知识点是什么

- 在**同一个类**中定义多个**方法名相同、参数列表不同**的方法，就是方法重载。
- 目的：同一个语义操作支持不同输入，调用方不用记一堆长名字。例如 `println(int)`、`println(String)`、`println(Object)` 都叫 `println`。
- 判断重载看三点：**参数个数 / 参数类型 / 参数顺序**；与返回值、访问修饰符、形参名**无关**。

## 2. Demo 想表达什么

`Cat` 类同时提供了 `run()` 和 `run(String name)`，并通过构造方法的多种签名进一步呈现重载。教学目标：

- 直观感受到"同名方法，不同参数，调用方会自动匹配"的便利。
- 与后面继承章节中的"方法重写（Override）"形成对照。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class Cat {
    // 无参 run
    public void run() {
        eat();
        System.out.println("小猫快跑");
    }

    // 带参 run：参数列表不同 → 构成重载
    public void run(String name) {
        System.out.println(name + "快跑");
    }

    // 构造方法同样可以重载
    public Cat() { ... }
    public Cat(String name) { ... }
    public Cat(String name, int month, double weight, String species) { ... }
}
```

### 3.2 代码说明

- `run()` 和 `run(String name)` 同名但参数不同，编译器会根据调用时**实参的静态类型**选择最合适的一个。
- 构造方法也是方法，当然也能重载；这是实现"多种初始化入口"的常见手段。
- 仅修改返回值不算重载，例如 `public int run()` 和 `public void run()` 会直接编译报错。

## 4. 相关 API / 语法 / 常用写法

- JDK 里的典型重载：`String.valueOf(...)`、`Arrays.sort(...)`、`Collections.sort(...)`、`System.out.println(...)`。
- `StringBuilder.append(int)` / `append(String)` / `append(Object)` 全是重载。
- 方法参数涉及自动装箱、可变参数时，优先级：**精确匹配 > 自动类型提升 > 装箱 > 可变参数**。
- `static` 方法同样可以重载，这也是最常见的形式（工具类）。

## 5. 生产场景怎么用

- **工具类**：`StringUtils.isBlank(CharSequence)` / `DateUtils.format(Date)` / `DateUtils.format(Date, String pattern)`。
- **DAO/Repository**：`findById(Long)` / `findById(Long, boolean includeDeleted)` 多入口查询。
- **REST 控制器**：在一个接口类里把 `GET /user/{id}` 和 `GET /user?name=` 拆成两个参数不同的 handler。
- **Builder 构建器**：`builder().name("a").name("a", true)` 这种允许不同粒度配置的链式 API。
- **日志适配**：`logger.info(msg)` / `logger.info(msg, arg)` / `logger.info(msg, Object... args)`。

## 6. 容易踩的坑

- 把**返回值类型**作为区分依据——不允许，编译不过。
- `void f(int, String)` 和 `void f(String, int)` 构成重载（顺序不同）；但如果你调用时有自动类型提升，可能出现"看着应该走 A 实际走了 B"的歧义。
- 和"可变参数"混搭时：`f(int... xs)` 和 `f(int x)` 会让 `f(1)` 优先匹配精确版本，容易混淆。
- **重载 ≠ 重写**。重载发生在同一个类（编译期决定）；重写发生在父子类（运行期决定）。本 demo 的 `run(String name)` 只是重载。

## 7. 这个 Demo 可以怎么补强

- 补一组会产生歧义的重载，编译时故意让 IDE 飘红，让学习者体会"最近匹配"原则。
- 加 `public void run(String... names)` 可变参数版本，演示它和普通重载的优先级。
- 结合泛型加一个 `public <T> void run(List<T> list)`，让学生提前感受泛型对重载选择的影响。

## 8. 一句话总结

重载是"同名不同参"，提升同一语义下的调用灵活性；选择在编译期完成，与继承、多态无关。
