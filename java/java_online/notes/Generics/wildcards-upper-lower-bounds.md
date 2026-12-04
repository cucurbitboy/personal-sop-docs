---
firstRecorded: 2026-11-23
---

# 通配符与上下界（? extends / ? super）

## 1. 这个知识点是什么

前面讲过，`List<String>` **不是** `List<Object>` 的子类——泛型是**不变**（invariant）的。但现实中我们经常希望「一个方法能接收 `List<Circle>`、`List<Rectangle>`、`List<Shape>` 都行」，这时就需要**通配符**。

- `?`：无界通配符，任意类型。只能读到 `Object`，几乎不能写入（只能写 `null`）。
- `? extends T`：**上界**，表示「某个 T 或 T 的子类」。**只读不写**（PECS: Producer Extends）。
- `? super T`：**下界**，表示「某个 T 或 T 的父类」。**只写不读具体类型**（PECS: Consumer Super）。

PECS 口诀来自 Joshua Bloch 的《Effective Java》：**P**roducer `extends`，**C**onsumer `super`。意思是：
- 如果集合是「生产者」（你从里面取元素），用 `? extends T`。
- 如果集合是「消费者」（你往里面塞元素），用 `? super T`。

这是面试高频题，也是理解 `Stream`、`Comparator` 等 API 签名的钥匙。

## 2. Demo 想表达什么

`ShapeUtils` 用一个类继承体系 `Shape ← Rectangle ← Square` 和 `Shape ← Circle`，演示两件事：
- `drawAll(List<? extends Shape>)` 可以接收 `List<Circle>`、`List<Rectangle>`、`List<Square>`，把形状都画一遍（上界，典型生产者）。
- `doSth(List<? super Rectangle>)` 可以接收 `List<Rectangle>`、`List<Shape>`、`List<Object>`，但**不能**接收 `List<Square>`（下界，典型消费者）。

涉及文件：`com/imooc/pt/shape/Shape.java`、`Circle.java`、`Rectangle.java`、`Square.java`、`ShapeUtils.java`。

## 3. 核心代码解析

### 3.1 关键代码

```java
// 类型体系
public  class Shape { public void draw(){}; }
public class Circle extends Shape    { @Override public void draw(){ ... } }
public class Rectangle extends Shape { @Override public void draw(){ ... } }
public class Square extends Rectangle{ @Override public void draw(){ ... } }

// 上界：只读
public void drawAll(List<? extends Shape> shapeList){
    for (Shape shape : shapeList) {
        shape.draw();
    }
}

// 下界：只写
public void doSth(List<? super Rectangle> shapeList){
    // shapeList.add(new Rectangle());    // ok
    // shapeList.add(new Square());       // ok，Square 是 Rectangle 的子类
    // Rectangle r = shapeList.get(0);    // 编译错误，只能拿到 Object
}

// 调用
ShapeUtils utils = new ShapeUtils();
List<Circle> circleList = new ArrayList<>();
utils.drawAll(circleList);               // 合法：Circle 是 Shape 的子类

List<Square> list = new ArrayList<>();
// utils.doSth(list);                    // 非法：Square 是 Rectangle 的子类，不是父类
```

### 3.2 代码说明

**上界 `? extends Shape`**：
- 编译器知道列表里的每个元素一定是 `Shape` 或其子类，所以可以安全地取出来当 `Shape` 调用 `draw()`。
- 但编译器不知道具体是 `Circle` 还是 `Rectangle`，所以**不能 `add` 任何东西**（除了 `null`）——万一容器实际是 `List<Circle>`，你往里塞 `Rectangle` 就破坏了类型安全。
- **适合：遍历、读取、流式处理**。

**下界 `? super Rectangle`**：
- 编译器知道容器能容纳 `Rectangle` 及其子类（`Square`），所以可以安全地 `add(rectangle)`、`add(square)`。
- 但读出来的元素只能保证是 `Object`（容器可能是 `List<Shape>` 甚至 `List<Object>`），所以 `get` 只能赋给 `Object`。
- **适合：追加、回填、收集**。

**类型体系演示**：
- `drawAll(List<Circle>)` 成立，因为 `Circle extends Shape` 匹配 `? extends Shape`。
- `doSth(List<Square>)` 不成立，因为 `Square` 是 `Rectangle` 的**子类**而非父类，不满足 `? super Rectangle`。

Demo 里 `doSth` 方法体是空的，只是演示签名，生产代码里它通常会往 `shapeList` 里 `add` 元素。

## 4. 相关 API / 语法 / 常用写法

- **标准 PECS 签名**：
  ```java
  public static <T> void copy(List<? super T> dest, List<? extends T> src) { ... }
  //                          ^^^^^^^^^ 消费者   ^^^^^^^^^^^ 生产者
  ```
- **JDK 典型例子**：
  - `Collections.copy(List<? super T> dest, List<? extends T> src)`。
  - `Collections.addAll(Collection<? super T> c, T... elements)`。
  - `Stream.collect(Collector<? super T, A, R> collector)`。
  - `Comparator<? super T>`：一个能比较 `T` 的比较器，也能用在 `T` 的子类集合上。
- **常见语法**：
  - `List<?>`：等价于 `List<? extends Object>`，几乎等同只读。
  - `List<Object>`：一个具体类型，只能接收 `List<Object>`，不能接收 `List<String>`。
  - `<T extends Number & Comparable<T>>`：多重上界，`extends` 后可接口多个。

## 5. 生产场景怎么用

- **回调 / 消费方法**：`addAll(Collection<? super User> sink)`，能往任何「能装得下 User」的集合里灌数据。
- **只读遍历**：`process(List<? extends Event> events)`，调用方可以传 `List<LoginEvent>`、`List<OrderEvent>`，方法体只读。
- **Comparator 复用**：`Comparator<Animal>` 直接用来排序 `List<Dog>`（因为 `Comparator<? super Dog>` 允许），避免为每个子类写比较器。
- **Stream / Function API**：`map(Function<? super T, ? extends R>)`，这是 PECS 的完美实践——输入类型用 `super` 放宽，输出类型用 `extends` 放宽。
- **事件总线**：`subscribe(Class<? extends Event> type, Consumer<? super Event> handler)`。
- **DAO 批量写**：`batchInsert(Collection<? super UserDO> buffer, List<? extends UserDO> input)`。

理解了 PECS，再看 `Collectors.toMap(Function<? super T, ? extends K>, Function<? super T, ? extends U>)` 这种签名就不会发怵。

## 6. 容易踩的坑

- **想当然地写 `List<Shape>`**：API 用 `List<Shape>` 会拒绝 `List<Circle>`，一定用 `List<? extends Shape>`。
- **上界列表尝试 `add`**：编译报 `capture of ? extends Shape`。记住「上界只读」。
- **下界列表尝试具体类型 `get`**：`Rectangle r = list.get(0)` 报错，只能 `Object o = list.get(0)` 后再强转（并承担风险）。
- **自己设计 API 不加通配符**：自定义工具方法写 `public void process(List<Event> list)`，调用方每次都要转型或复制列表；用 `List<? extends Event>` 就都解决了。
- **把通配符当类型参数用**：`<? extends Shape>` 不是泛型声明，只能出现在类型**使用**处（如字段、参数）；想在方法签名里既读又写，应该用泛型方法 `<T extends Shape> void handle(List<T> list)`。
- **数组里没有通配符这个概念**：`Shape[]` 允许 `Circle[]` 传进去（协变），但会在运行时抛 `ArrayStoreException`；集合则在编译期就挡住了——这也是 `List<Shape>` **不能**接收 `List<Circle>` 的原因。

## 7. 这个 Demo 可以怎么补强

- `doSth` 方法体是空的，应该加 `shapeList.add(new Rectangle())` 和 `shapeList.add(new Square())`，并尝试 `Rectangle r = shapeList.get(0)`（会编译失败），让 PECS 规则**具象化**。
- 可以加一个反面示例：`public void badDraw(List<Shape> list)`，传入 `List<Circle>` 编译失败，和 `List<? extends Shape>` 对比。
- 补一个 `Collections.copy(dest, src)` 的调用，让学生看到标准库里的 PECS 真身。
- 加一个 `Comparator<? super Rectangle>` 用 `Comparator<Shape>` 排序 `List<Rectangle>` 的例子，帮助建立「下界用在消费侧」的直觉。

## 8. 一句话总结

`extends` 管收（只读生产者），`super` 管发（只写消费者），不变的 `List<T>` 只在两端都要操作的时候用；记住 PECS 三个字母，90% 的通配符题目都能直接秒。
