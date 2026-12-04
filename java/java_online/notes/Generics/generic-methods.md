---
firstRecorded: 2026-11-23
---

# 泛型方法

## 1. 这个知识点是什么

泛型方法是在**方法级别**声明类型参数的方法，语法是在返回类型前加 `<T>`：

```java
public <T> List<T> transferToList(T[] array) { ... }
```

它和泛型类的区别很关键：
- 泛型类的类型参数由**类的使用者**在 `new` 时确定（例如 `new CollectionUtils<String>()`）。
- 泛型方法的类型参数由**方法的调用者**在每次调用时确定，编译器通常会根据实参自动推断（类型推断）。

换句话说，泛型方法让**不同调用者**可以用同一个方法操作不同类型，而且每次调用都能保持强类型约束。静态方法里如果要用泛型，就**必须**是泛型方法（因为它不依赖类的实例化）。

## 2. Demo 想表达什么

`PtMethod.transferToList` 把任意类型的数组转成对应泛型的 `List`：传 `String[]` 进去就得到 `List<String>`，传 `Integer[]` 进去就得到 `List<Integer>`——类型由实参自动推断，调用者不用显式指定。

涉及文件：`com/imooc/pt/PtMethod.java`。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class PtMethod {
    // 泛型方法：返回类型、参数类型共用同一个 T
    public <T> List<T> transferToList(T[] array){
        List<T> list = new ArrayList();
        for (T item : array) {
            list.add(item);
        }
        return list;
    }

    public static void main(String[] args) {
        PtMethod ptMethod = new PtMethod();
        String[] array = {"A", "B", "C", "D", "E"};
        List<String> list = ptMethod.transferToList(array);   // T 推断为 String
        System.out.println(list);
    }
}
```

### 3.2 代码说明

- 返回值 `List<T>` 前面的 `<T>` 是**类型参数的声明**，这一步不能省，否则 `T` 就是未知标识符。
- `T[] array` 和返回值 `List<T>` 共用同一个 `T`，这就锁定了「进什么类型的数组，出什么类型的 List」。
- 调用时 `transferToList(array)` 没有写 `<String>`，编译器通过 `array` 的实际类型推断出 `T = String`。需要显式写法时可以 `ptMethod.<String>transferToList(array)`，但极少用到。
- Demo 里 `new ArrayList()` 仍然是 raw type，生产代码应写 `new ArrayList<T>()` 或 `new ArrayList<>()`。

## 4. 相关 API / 语法 / 常用写法

- **多个类型参数**：`public <K, V> Map<K, V> pair(K k, V v)`。
- **有界类型参数**：`public <T extends Comparable<T>> T max(T a, T b)`，约束 `T` 必须可比较。
- **显式指定类型**：`Collections.<String>emptyList()`，当编译器推断不出或你想强调类型时使用。
- **静态泛型方法**：`public static <E> List<E> of(E... elements)`，`Collections.emptyList`、`List.of` 都是这种。
- **常见 JDK 示例**：
  - `Collections.sort(List<T>)`、`Collections.max(Collection<? extends T>)`。
  - `Arrays.asList(T... a)`。
  - `Optional.of(T value)`、`Optional.ofNullable(T value)`。
  - `Stream<T>.map(Function<? super T, ? extends R>)`。

## 5. 生产场景怎么用

- **通用工具类**：`BeanUtils.copy(Source source, Class<T> target)` / `JsonUtils.fromJson(String json, Class<T> clazz)` / `JsonUtils.fromJson(String json, TypeReference<T> ref)`。
- **转换器 / Mapper**：`<S, T> T convert(S source, Function<S, T> converter)`。
- **泛型 DAO 方法**：`<T> T selectOne(String sql, Class<T> type)`。
- **统一响应封装**：`public static <T> Result<T> success(T data) { ... }`，调用方 `Result.success(user)` 自动推断出 `Result<User>`。
- **Stream 流式处理**：`stream.collect(Collectors.toMap(User::getId, Function.identity()))`，`Function.identity` 本身就是泛型方法。
- **Mockito / 断言**：`when(service.find(any())).thenReturn(...)`，`any()` 是静态泛型方法。

统一响应封装那个例子几乎每个 Spring Boot 项目都会出现，值得记住：

```java
public class Result<T> {
    private int code;
    private String msg;
    private T data;

    public static <T> Result<T> success(T data) {
        Result<T> r = new Result<>();
        r.code = 0; r.msg = "ok"; r.data = data;
        return r;
    }
}
```

## 6. 容易踩的坑

- **声明位置错了会编译失败**：`public List<T> foo(T[] arr)` 没有 `<T>` 前缀，编译器不认识 `T`。
- **类上的 `T` 和方法上的 `T` 是两个东西**：

  ```java
  class Foo<T> {
      public <T> void bar(T x) { ... }   // 方法里的 T 遮蔽了类上的 T
  }
  ```

  这种遮蔽几乎一定是 bug，起名要区分，比如方法用 `R`、`U`。
- **类型擦除导致不能按返回类型重载**：`public <T> List<T> find()` 和 `public <T> Set<T> find()` 编译失败，擦除后签名相同。
- **推断失败时报错信息晦涩**：`List<Integer> list = transferToList(new String[]{"a"})` 会提示 `inference variable T has incompatible bounds`，养成反向阅读习惯：先看左边期望类型，再看右边实参。
- **不能 `new T()` / `new T[n]`**：和泛型类同样的擦除限制，需要时传 `Class<T>` 或 `Supplier<T>`。

## 7. 这个 Demo 可以怎么补强

- 可以加一个**有界**泛型方法，比如 `<T extends Number> double sum(List<T> nums)`，顺便对比「泛型方法」和「通配符方法」。
- 可以展示编译器推断失败的例子，引出显式类型调用 `ptMethod.<String>transferToList(arr)`。
- `Arrays.asList` 本身就是现成实现，推荐学生对比自己写的 `transferToList` 和 JDK 写法，看标准库如何处理 `@SafeVarargs`、空数组等边界。

## 8. 一句话总结

泛型方法把类型参数绑定到一次「调用」上，常见于工具类和静态方法；识别它的标志就是方法签名里的 `<T>` 出现在返回类型前面。
