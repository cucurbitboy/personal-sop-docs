---
firstRecorded: 2026-11-23
---

# 泛型集合与原始类型（Raw Type）

## 1. 这个知识点是什么

Java 泛型（Generics）是 JDK 5 引入的编译期类型参数化机制。它让集合等容器把「存放什么类型的元素」变成一个可以声明的参数，例如 `List<String>`、`Map<Long, User>`。

它要解决的核心问题有两个：
- **类型安全**：编译期就能发现「把 `Float` 塞进装 `String` 的列表」这种错误，而不是等到运行时抛 `ClassCastException`。
- **消除强制类型转换**：`list.get(0)` 直接返回 `String`，不需要 `(String)` 强转。

与之相对的是 **原始类型（Raw Type）**，即写成 `ArrayList` 而不写 `<>`。它是 JDK 5 为了向下兼容老代码保留的写法，相当于把所有元素当 `Object` 处理，**新代码里不应该出现**。

## 2. Demo 想表达什么

`ListSample` 通过两个方法对比同一段逻辑在「不加泛型」和「加泛型」两种写法下的差异：
- `sample1()` 用的是原始类型 `ArrayList`，可以塞进任何类型，编译器不报错，但运行时强转会炸。
- `sample2()` 用 `ArrayList<String>`，`.add(3.1415926f)` 这行会被编译器直接拒绝。

涉及文件：`com/imooc/pt/ListSample.java`。

## 3. 核心代码解析

### 3.1 关键代码

```java
// 原始类型 —— 危险
public void sample1(){
    ArrayList bookList = new ArrayList();
    bookList.add("三国演义");
    bookList.add("水浒传");
    bookList.add(3.1415926f);           // 编译器不拦，运行时才爆
    Object o1 = bookList.get(0);
    String bookName1 = (String)o1;      // 必须强转
    System.out.println(bookName1.substring(0,1));
    Object o2 = bookList.get(2);
    String bookName2 = (String)o2;      // ClassCastException: Float cannot be cast to String
    System.out.println(bookName2.substring(0,1));
}

// 带泛型 —— 安全
public void sample2(){
    ArrayList<String> bookList = new ArrayList();
    bookList.add("三国演义");
    bookList.add("水浒传");
    // bookList.add(3.1415926f);        // 编译期报错，根本进不了运行时
    String bookName1 = bookList.get(0); // 无需强转
    System.out.println(bookName1.substring(0,1));
}
```

### 3.2 代码说明

- `sample1()` 把 `Float` 放进本应装字符串的列表，**编译期没有任何提示**，因为原始类型退化成了 `ArrayList<Object>`。
- 问题在 `get(2)` 之后的强转暴露，抛 `ClassCastException`。这是典型的「延迟到运行时的错误」，生产环境上最难查。
- `sample2()` 声明 `ArrayList<String>`，类型信息进入编译器的类型系统，非字符串的 `add` 直接编译失败，`get` 返回值也自动是 `String`。
- Demo 里 `new ArrayList()` 右边没写 `<>`，IDE 会提示「未检查的转换」。JDK 7 开始推荐菱形语法 `new ArrayList<>()`。

## 4. 相关 API / 语法 / 常用写法

- `List<E>` / `ArrayList<E>` / `LinkedList<E>`：有序列表。
- `Set<E>` / `HashSet<E>` / `TreeSet<E>`：集合，去重。
- `Map<K, V>` / `HashMap<K, V>` / `ConcurrentHashMap<K, V>`：键值对。
- `Queue<E>` / `Deque<E>`：队列 / 双端队列。
- **菱形语法**：`Map<Long, User> map = new HashMap<>();`，右侧类型由左边推断。
- **不可变集合**（JDK 9+）：`List.of("a", "b")`、`Map.of(1L, user)`，返回不可变视图，常用于常量列表。
- **类型推断**（JDK 10+）：`var users = new ArrayList<User>();`，编译期仍然是强类型，只是书写简化。

## 5. 生产场景怎么用

- **DAO / Mapper 返回值**：`List<UserDO> selectByDeptId(Long id)`，调用方直接拿到强类型列表。
- **Service 层业务集合**：`Map<Long, Order> orderById = ...`，避免每次 `get` 后强转。
- **Controller 响应体**：`ResponseEntity<List<UserVO>>`，Spring 会按泛型序列化 JSON。
- **配置映射**：`@ConfigurationProperties` 绑定 `List<String> whitelist`，Spring Boot 根据泛型做类型转换。
- **工具方法签名**：`Collections.sort(List<T>)`、`Stream.toList()`，全靠泛型约束输入输出类型。

一条经验：只要容器跨了方法边界，就应该带泛型。裸 `List`、`Map` 出现在 API 签名上，几乎可以认为是技术债。

## 6. 容易踩的坑

- **原始类型会让整个表达式降级**：`List raw = userList; raw.add(new Order());` 之后 `userList` 再取出来就是脏数据。
- **泛型是编译期概念，运行时会擦除**：`list instanceof List<String>` 不能写；`new T[10]` 不能写；反射拿到的泛型信息要通过 `ParameterizedType`。
- **协变不成立**：`List<String>` **不是** `List<Object>` 的子类。这和数组（`String[]` 是 `Object[]` 的子类）完全不同。
- **装箱陷阱**：`List<Integer>` 不能放 `int`，会走自动装箱，大量数据下 GC 压力明显，考虑 `IntStream` 或 Eclipse Collections。
- **`null` 可以进任何泛型容器**，但消费端的 NPE 责任还在你身上。

## 7. 这个 Demo 可以怎么补强

课堂 demo 只演示了 raw type 的危险，可以再补两点：
- 展示 `List<Object>` 与 `List<String>` 的「非父子关系」：写一个接收 `List<Object>` 的方法，把 `List<String>` 传进去，会编译失败，引出下一篇「通配符」。
- 演示泛型擦除：`list1.getClass() == list2.getClass()`，即便声明不同泛型，`getClass()` 结果相同，让学生建立对擦除的直觉。

## 8. 一句话总结

泛型把「装什么」写进类型里，让编译器替你挡住强转错误；看到 raw type 就警觉，它只是历史兼容的遗物。
