---
firstRecorded: 2026-11-23
---

# 泛型类

## 1. 这个知识点是什么

泛型类是在类定义上声明类型参数的类：`class Foo<E> { ... }`。类内部所有用到 `E` 的字段、方法参数、返回值都会在实例化时被固化为具体类型。

它解决的问题是**同一套逻辑要作用在多种类型上，但又不想牺牲类型安全**。典型代表就是集合框架：`ArrayList<E>`、`HashMap<K, V>`、`Optional<T>`，它们的内部逻辑和 `E`、`K`、`V` 的具体类型无关，只关心「能往里放，能取出来」。

类型参数命名有约定俗成：
- `E` —— Element，集合元素。
- `T` —— Type，通用类型。
- `K` / `V` —— Key / Value。
- `R` —— Return。
- `N` —— Number。

## 2. Demo 想表达什么

`CollectionUtils<E>` 实现了一个「往里加元素，随机返回一个」的工具类，通过泛型参数 `E` 让它既能装 `String`，也能装任何对象，而 `add` 和 `randomSelect` 的类型一致性由编译器保证。

涉及文件：`com/imooc/pt/CollectionUtils.java`。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class CollectionUtils<E> {
    private List<E> data = new ArrayList();

    public void add(E element){
        data.add(element);
    }

    public E randomSelect(){
        int idx = new Random().nextInt(data.size());
        return data.get(idx);
    }

    public static void main(String[] args) {
        CollectionUtils<String> utils = new CollectionUtils();
        utils.add("张三");
        utils.add("李四");
        String name = utils.randomSelect();   // 直接拿到 String
        System.out.println(name);
    }
}
```

### 3.2 代码说明

- `class CollectionUtils<E>`：在类名后声明类型参数 `E`，作用域是整个类。
- `private List<E> data`：内部容器和外层共用一个 `E`，保证了「进来的什么类型，出去也是什么类型」。
- `add(E element)` 和 `E randomSelect()`：一进一出全用 `E`，这是泛型类最典型的收益——**一处声明，全类受益**。
- `CollectionUtils<String> utils`：实例化时把 `E` 绑定为 `String`，之后 `add("张三")` 必须是字符串，`randomSelect()` 的返回值编译期就是 `String`，不用强转。
- 小缺陷：`new ArrayList()` 和 `new CollectionUtils()` 右边都没写 `<>`，应该用菱形语法 `new ArrayList<>()` / `new CollectionUtils<>()`。

## 4. 相关 API / 语法 / 常用写法

- **多个类型参数**：`class Pair<K, V> { private K key; private V value; ... }`。
- **泛型字段**：通过 `private E field` 直接持有，不能 `new E()`（擦除导致无法创建未知类型实例，需要通过 `Class<E>` 或 `Supplier<E>` 传入工厂）。
- **泛型数组不可直接 new**：`E[] arr = new E[10];` 非法，常见替代写法 `(E[]) new Object[10]`，并加 `@SuppressWarnings("unchecked")`。
- **有界泛型类**：`class NumberBox<N extends Number>`，后面文章会讲。
- **实现泛型接口**：`class UserDAO implements BaseDAO<User, Long>` —— MyBatis-Plus、Spring Data 的标准套路。

## 5. 生产场景怎么用

- **分层架构的公共 Repository**：`BaseMapper<T>`（MyBatis-Plus）、`JpaRepository<T, ID>`（Spring Data），一次实现通用 CRUD，所有具体 DAO 继承即用。
- **通用响应封装**：`class Result<T> { int code; String msg; T data; }`，所有接口返回 `Result<UserVO>`、`Result<List<OrderVO>>`，序列化、异常处理统一。
- **分页对象**：`class Page<T> { List<T> records; long total; int pageNum; int pageSize; }`。
- **缓存工具**：`class CacheWrapper<V>`，封装 `get`、`put`、`expireAt`，在不同业务域复用。
- **事件总线 / 消息载体**：`class Event<T> { String type; T payload; long timestamp; }`。
- **策略容器**：`class StrategyRegistry<T extends Strategy>`，按类型注册/查找。

一个观察：业务代码里真正自己写 `class Foo<T>` 的场景不多，但**看到 `BaseXxx<T>`、`Result<T>`、`Page<T>` 这类就该秒懂**——这三类覆盖了 80% 的日常使用。

## 6. 容易踩的坑

- **类型参数是实例级别**：`CollectionUtils<String>` 和 `CollectionUtils<Integer>` 是**同一份字节码**（擦除），所以静态字段/方法不能用类上的 `E`，会编译失败。
- **不能 `new E()` / `new E[]`**：编译期擦除后 JVM 不知道具体类型。需要时传入 `Class<E> clazz`，用 `clazz.getDeclaredConstructor().newInstance()`。
- **继承时要么传具体类型、要么继续带泛型**：`class StringCollectionUtils extends CollectionUtils<String>` 和 `class MyUtils<E> extends CollectionUtils<E>` 都行，不写就退化成 raw type。
- **序列化要谨慎**：Jackson、Gson 反序列化泛型时需要 `TypeReference<Result<UserVO>>`，否则拿到的是 `Result<LinkedHashMap>`。
- **equals / hashCode 注意擦除**：`new CollectionUtils<String>().getClass().equals(new CollectionUtils<Integer>().getClass())` 为 `true`。

## 7. 这个 Demo 可以怎么补强

- Demo 用了 raw type 实例化（`new CollectionUtils()`），该换成 `new CollectionUtils<>()` 演示菱形语法。
- 可以加一个 `List<E> getAll()` 方法返回不可变快照，引出 `List.copyOf` 和「只读视图」的设计选择。
- 建议补一个**实现泛型接口**的例子，比如 `class CollectionUtils<E> implements Iterable<E>`，学生会立刻理解 `for (E e : utils)` 背后是泛型接口。

## 8. 一句话总结

泛型类让「一套逻辑 + 多种类型」成为可能；看到 `class Foo<T>`，把 `T` 想成「调用者决定的占位符」就不会晕。
