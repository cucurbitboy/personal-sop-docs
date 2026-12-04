---
created: 2026-12-04
---

# Java Stream 与 IO 流：常用操作和示例

配套笔记：[泛型详解](./泛型详解与示例.md)、[常用 API 与 IO 示例笔记](./常用API与IO示例笔记.md)。本章把示例输出直接写在代码后的注释中，便于边读边记。

环境：JDK 17；Stream 基础 API 从 Java 8 开始可用，较新 API 单独标注。每个 Java 代码块是完整程序，保存为 public class 同名文件，可用 `java 文件名.java` 运行；Hutool 示例还需依赖。注释中的 `\n` 表示实际输出换行。

## 1. 先分清两个“流”

| 对比 | Stream API | IO 流 |
| --- | --- | --- |
| 核心用途 | 对元素做筛选、映射、汇总 | 读写文件、网络等数据 |
| 常见包 | `java.util.stream` | `java.io` |
| 常见类型 | `Stream<T>`、IntStream | InputStream、OutputStream、Reader、Writer |
| 常见写法 | source → 中间操作 → 终结操作 | 打开资源 → read/write → 关闭资源 |
| 数据是否存在流里 | Stream 是处理管道，不是存储容器 | IO 流是读写通道，不等于文件本身 |

`Files.lines(path)` 把两者联系起来：从文件取得字符串 Stream，需要关闭它以释放文件资源；普通集合产生的流通常没有这种外部资源。

## 2. 获取 Stream 对象

### 2.1 单列集合、双列集合、数组、零散数据

“单列集合”通常指 List、Set 等 Collection；“双列集合”通常指 Map。Map 不继承 Collection，也没有直接的 stream()，要先选键、值或键值对视图。

```java
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class StreamSourceDemo {
    public static void main(String[] args) {
        // Collection 接口提供默认方法 stream()，List、Set 都可以使用
        List<String> names = Arrays.asList("Tom", "Amy", "Bob");
        System.out.println(names.stream().count()); // 输出：3

        // LinkedHashMap 保持插入顺序，避免演示输出依赖 HashMap 的遍历顺序
        Map<String, Integer> ages = new LinkedHashMap<>();
        ages.put("Tom", 18);
        ages.put("Amy", 20);
        System.out.println(ages.keySet().stream().collect(Collectors.toList())); // 输出：[Tom, Amy]
        System.out.println(ages.values().stream().collect(Collectors.toList())); // 输出：[18, 20]
        List<String> pairs = ages.entrySet().stream()
            .map(entry -> entry.getKey() + "=" + entry.getValue())
            .collect(Collectors.toList());
        System.out.println(pairs); // 输出：[Tom=18, Amy=20]

        String[] words = {"Java", "Spring"};
        System.out.println(Arrays.stream(words).collect(Collectors.toList())); // 输出：[Java, Spring]
        System.out.println(Stream.of("A", "B", "C").count()); // 输出：3

        int[] numbers = {1, 2, 3};
        System.out.println(Arrays.stream(numbers).sum()); // 输出：6
        System.out.println(Stream.of(numbers).count()); // 输出：1
        System.out.println(Arrays.stream(numbers).boxed().collect(Collectors.toList())); // 输出：[1, 2, 3]
    }
}
```

`Arrays.stream(int[])` 得到 IntStream，支持 sum/average 等数字方法；`Stream.of(int[])` 得到只有一个 int[] 元素的流。`boxed()` 把 IntStream 转为 `Stream<Integer>`。double[]、long[] 也有对应的基本类型流。

## 3. Stream 常用中间操作

中间操作返回新的流管道，通常延迟到终结操作才执行。Stream 只能使用一次；终结后需要从数据源重新创建流。

| API | 作用 | 注意 |
| --- | --- | --- |
| `filter(predicate)` | 保留条件为 true 的元素 | 不是修改原集合的 removeIf |
| `limit(n)` | 最多保留 n 项 | n 不能为负 |
| `skip(n)` | 跳过前 n 项 | n 不能为负，超过长度得到空流 |
| `distinct()` | 去重 | 对象去重依赖正确的 equals/hashCode |
| `map(function)` | 每个元素转换为另一个结果 | 类型可以改变，例如 String → Integer |
| `flatMap(function)` | 转换后把多个子流展开 | 常见于二维列表变一维 |
| `sorted()` / `sorted(comparator)` | 排序 | 自然排序或自定义规则 |
| `Stream.concat(a, b)` | 把两个流接在一起 | 静态组合方法，不是 `.concat(...)` 实例方法 |

```java
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class StreamIntermediateDemo {
    public static void main(String[] args) {
        List<Integer> numbers = Arrays.asList(5, 2, 2, 4, 1, 3);
        System.out.println(numbers.stream().filter(n -> n % 2 == 0).collect(Collectors.toList())); // 输出：[2, 2, 4]
        System.out.println(numbers.stream().limit(3).collect(Collectors.toList())); // 输出：[5, 2, 2]
        System.out.println(numbers.stream().skip(2).limit(2).collect(Collectors.toList())); // 输出：[2, 4]
        System.out.println(numbers.stream().distinct().collect(Collectors.toList())); // 输出：[5, 2, 4, 1, 3]
        System.out.println(numbers.stream().map(n -> n * 10).collect(Collectors.toList())); // 输出：[50, 20, 20, 40, 10, 30]
        System.out.println(numbers.stream().distinct().sorted().collect(Collectors.toList())); // 输出：[1, 2, 3, 4, 5]
        System.out.println(numbers.stream().distinct().sorted(Comparator.reverseOrder()).collect(Collectors.toList())); // 输出：[5, 4, 3, 2, 1]
        System.out.println(numbers); // 输出：[5, 2, 2, 4, 1, 3]

        List<String> merged = Stream.concat(Stream.of("A", "B"), Stream.of("C"))
            .collect(Collectors.toList());
        System.out.println(merged); // 输出：[A, B, C]

        List<List<String>> groups = Arrays.asList(Arrays.asList("A", "B"), Arrays.asList("C"));
        System.out.println(groups.stream().flatMap(List::stream).collect(Collectors.toList())); // 输出：[A, B, C]
        System.out.println(Stream.of("12", "34").map(Integer::parseInt).collect(Collectors.toList())); // 输出：[12, 34]
    }
}
```

### 3.1 “流不会修改数据源”的准确边界

上述 filter、map、sorted 等操作本身不会原地改写源集合；但流里的元素通常仍指向原来的对象。若你在 Lambda 中调用 setter、修改集合或写共享变量，就可能改变原始数据或制造并发问题。

```java
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class StreamReferenceDemo {
    static class User {
        String name;
        User(String name) { this.name = name; }
    }

    public static void main(String[] args) {
        List<User> source = Arrays.asList(new User("Tom"));
        List<User> selected = source.stream().filter(u -> u.name.startsWith("T"))
            .collect(Collectors.toList());
        selected.get(0).name = "Amy"; // 修改同一个对象，不是深拷贝
        System.out.println(source.get(0).name); // 输出：Amy

        // 真正需要独立对象时，显式转换为新对象
        List<User> copied = source.stream().map(u -> new User(u.name)).collect(Collectors.toList());
        copied.get(0).name = "Bob";
        System.out.println(source.get(0).name); // 输出：Amy
        System.out.println(copied.get(0).name); // 输出：Bob
    }
}
```

业务逻辑尽量写成无副作用的转换。不要在遍历期间修改源集合，也不要用 peek 承担必须执行的更新；某些管道可被优化，不能用它保证副作用一定发生。

## 4. Stream 终结操作：不是“没有返回值”

**终结操作是产生最终结果或副作用、结束本次流管道的操作。** forEach 返回 void，count 返回 long，collect 返回集合等结果；返回结果即使仍可调用方法，也不代表原流可以继续消费。

| API | 返回值 | 用途 |
| --- | --- | --- |
| `forEach(action)` | void | 逐项处理 |
| `count()` | long | 统计数量 |
| `collect(collector)` | 由 Collector 决定 | 收集为 List、Map、字符串等 |
| `toArray(...)` | 数组 | 收集为数组 |
| `anyMatch` / `allMatch` / `noneMatch` | boolean | 判断存在 / 全部 / 全部不满足 |
| `findFirst()` / `findAny()` | Optional | 查找元素；空流可能无值 |
| `min` / `max` | Optional | 最小 / 最大项 |
| `reduce(...)` | 值或 Optional | 累积计算 |

```java
import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;

public class StreamTerminalDemo {
    public static void main(String[] args) {
        List<Integer> numbers = Arrays.asList(1, 2, 3, 4);
        Stream.of("A", "B").forEach(System.out::println); // 输出：A\nB
        System.out.println(numbers.stream().filter(n -> n > 2).count()); // 输出：2
        System.out.println(numbers.stream().anyMatch(n -> n > 3)); // 输出：true
        System.out.println(numbers.stream().allMatch(n -> n > 0)); // 输出：true
        System.out.println(numbers.stream().noneMatch(n -> n < 0)); // 输出：true
        System.out.println(numbers.stream().findFirst().orElse(-1)); // 输出：1
        System.out.println(numbers.stream().max(Integer::compareTo).orElse(-1)); // 输出：4
        System.out.println(numbers.stream().reduce(0, Integer::sum)); // 输出：10
        Integer[] array = numbers.stream().filter(n -> n % 2 == 0).toArray(Integer[]::new);
        System.out.println(Arrays.toString(array)); // 输出：[2, 4]

        Stream<Integer> once = numbers.stream();
        System.out.println(once.count()); // 输出：4
        try {
            once.count(); // 同一个流不能二次消费
        } catch (IllegalStateException e) {
            System.out.println("流已使用"); // 输出：流已使用
        }
    }
}
```

本章使用顺序流。并行流的 forEach 不保证遭遇顺序，要求保持已有顺序时用 forEachOrdered；它不会凭空给 HashSet 等无序来源建立业务顺序。findAny 不保证返回第一项。空流的 allMatch 和 noneMatch 为 true，anyMatch 为 false；使用 Optional.get 前必须考虑无值情况。

参考：[JDK Stream API：管道、终结操作与副作用约束](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Stream.html)。

## 5. 收集：单列集合与双列 Map

### 5.1 collect(Collectors.toList())

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

public class CollectListDemo {
    public static void main(String[] args) {
        List<String> source = Arrays.asList("Tom", "Amy", "Tom", "Bob");
        List<String> filtered = source.stream().filter(s -> s.length() == 3)
            .collect(Collectors.toList());
        System.out.println(filtered); // 输出：[Tom, Amy, Tom, Bob]

        List<String> mutable = source.stream().filter(s -> s.startsWith("T"))
            .collect(Collectors.toCollection(ArrayList::new));
        mutable.add("Tim");
        System.out.println(mutable); // 输出：[Tom, Tom, Tim]

        Set<String> unique = source.stream().collect(Collectors.toCollection(LinkedHashSet::new));
        System.out.println(unique); // 输出：[Tom, Amy, Bob]
        System.out.println(source.stream().collect(Collectors.joining(","))); // 输出：Tom,Amy,Tom,Bob
    }
}
```

- Collectors.toList() 不承诺具体实现和可修改性；需要明确可修改的列表，使用 toCollection(ArrayList::new)。
- Stream.toList() 是 Java 16+ 方法，返回不可修改列表；不要与 Collectors.toList() 混淆。
- Collectors.toSet() 不保证迭代顺序；演示要稳定保序时，显式收集到 LinkedHashSet。

### 5.2 Collectors.toMap：先看 Function 完整写法

正确方法名是 **toMap**。两个 Function 分别决定 key 和 value，Function 的泛型是“输入类型、输出类型”。下面输入 String，输出分别为 String 和 Integer。

```java
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

public class CollectMapDemo {
    public static void main(String[] args) {
        List<String> names = Arrays.asList("Tom", "Amy", "Li");
        Map<String, Integer> lengths = names.stream()
            .filter(name -> name.length() >= 3)
            .collect(Collectors.toMap(
                new Function<String, String>() {
                    @Override
                    public String apply(String name) { return name; }
                },
                new Function<String, Integer>() {
                    @Override
                    public Integer apply(String name) { return name.length(); }
                }
            ));
        // 默认 Map 不保证遍历顺序，输出前用 TreeMap 按 key 排序
        System.out.println(new TreeMap<>(lengths)); // 输出：{Amy=3, Tom=3}

        // 同一个逻辑：匿名类 -> Lambda / 方法引用
        Map<String, Integer> simplified = names.stream()
            .filter(name -> name.length() >= 3)
            .collect(Collectors.toMap(name -> name, String::length));
        System.out.println(new TreeMap<>(simplified)); // 输出：{Amy=3, Tom=3}

        // 重复 key：明确合并规则，并用第四个参数指定 Map 实现
        List<String> repeated = Arrays.asList("Tom", "Amy", "Tom");
        Map<String, Integer> counts = repeated.stream().collect(Collectors.toMap(
            Function.identity(), name -> 1, Integer::sum, LinkedHashMap::new
        ));
        System.out.println(counts); // 输出：{Tom=2, Amy=1}

        try {
            repeated.stream().collect(Collectors.toMap(Function.identity(), String::length));
        } catch (IllegalStateException e) {
            System.out.println("重复 key，需要合并规则"); // 输出：重复 key，需要合并规则
        }
    }
}
```

四个参数依次是：key 映射、value 映射、冲突合并函数、Map 工厂。`(oldValue, newValue) -> oldValue` 保留旧值；`Integer::sum` 用于求和计数，规则应按业务选择。

不要让 value 映射结果为 null，常见 toMap 收集实现会抛 NullPointerException；可以事先过滤或明确提供业务默认值。如果本来就要一个 key 对应多个对象，考虑 groupingBy，而非任意丢掉重复记录。

## 6. 双冒号 ::：方法引用

方法引用可以在函数式接口需要 Lambda 的位置使用，但要求参数、返回类型和目标方法相匹配；不是所有 Lambda 都能机械替换成双冒号。

| 写法 | 对应 Lambda | 类别 |
| --- | --- | --- |
| `System.out::println` | `s -> System.out.println(s)` | 特定对象的实例方法 |
| `Integer::parseInt` | `s -> Integer.parseInt(s)` | 静态方法 |
| `String::length` | `s -> s.length()` | 类型的实例方法，第一个输入作为接收对象 |
| `Integer::compareTo` | `(a, b) -> a.compareTo(b)` | 第一个输入是对象，其余输入是参数 |
| `ArrayList::new` | `() -> new ArrayList<>()` | 构造器引用 |
| `String[]::new` | `size -> new String[size]` | 数组构造器引用 |

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class MethodReferenceDemo {
    public static void main(String[] args) {
        List<String> list = Arrays.asList("Java", "IO");
        list.forEach(s -> System.out.println(s)); // 输出：Java\nIO
        list.forEach(System.out::println); // 输出：Java\nIO
        System.out.println(list.stream().map(String::length).collect(Collectors.toList())); // 输出：[4, 2]
        System.out.println(Arrays.asList("12", "34").stream().map(Integer::parseInt).collect(Collectors.toList())); // 输出：[12, 34]
        List<String> copy = list.stream().collect(Collectors.toCollection(ArrayList::new));
        System.out.println(copy); // 输出：[Java, IO]
        System.out.println(Arrays.toString(list.stream().toArray(String[]::new))); // 输出：[Java, IO]
        list.forEach(s -> System.out.println("名称：" + s)); // 输出：名称：Java\n名称：IO
    }
}
```

最后一个 Lambda 多了字符串拼接，不能直接换成 System.out::println。另一个容易忽略的区别：`list.forEach(...)` 本身是集合遍历方法，不必先创建 Stream；`list.stream().forEach(...)` 才是 Stream 的终结操作。

## 7. IO 流：字节流与字符流

“字节流是万能流”表示它能处理任意二进制数据，不代表它只常用于文本。复制图片、视频、PDF 优先使用字节流；按字符处理文本则使用字符流更自然。

| 方向与单位 | 抽象基类 | 文件流具体实现 | 用途 |
| --- | --- | --- | --- |
| 字节输入 | InputStream | FileInputStream | 读取文件字节 |
| 字节输出 | OutputStream | FileOutputStream | 写入文件字节 |
| 字符输入 | Reader | FileReader | 按编码读取文本 |
| 字符输出 | Writer | FileWriter | 按编码写入文本 |

这些类在 java.io 包。**FileInputStream、FileOutputStream、FileReader、FileWriter 都不是抽象类，可以 new。** FileReader 继承 InputStreamReader，FileWriter 继承 OutputStreamWriter，再分别继承 Reader、Writer。

共同规则：输入是数据进入当前程序，输出是数据离开当前程序；read(buffer) 返回本次实际读取长度，-1 表示结束；只处理 `0 ~ length-1` 的有效内容；资源使用 try-with-resources 自动关闭。

### 7.1 字节流：写入、读取和复制

```java
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public class ByteStreamDemo {
    public static void main(String[] args) throws Exception {
        Path source = Files.createTempFile("stream-source-", ".txt");
        Path target = Files.createTempFile("stream-target-", ".txt");
        try {
            try (FileOutputStream out = new FileOutputStream(source.toFile())) {
                out.write("你好Java".getBytes(StandardCharsets.UTF_8));
            }
            try (FileOutputStream out = new FileOutputStream(source.toFile(), true)) {
                out.write('!'); // append=true：追加；文件内容成为 你好Java!
            }
            long total = 0;
            try (FileInputStream in = new FileInputStream(source.toFile());
                 FileOutputStream out = new FileOutputStream(target.toFile())) {
                byte[] buffer = new byte[4];
                int length;
                while ((length = in.read(buffer)) != -1) {
                    out.write(buffer, 0, length); // 最后一次可能不足 4 字节
                    total += length;
                }
            }
            System.out.println(total); // 输出：11
            System.out.println(Files.readString(target, StandardCharsets.UTF_8)); // 输出：你好Java!
        } finally {
            Files.deleteIfExists(source);
            Files.deleteIfExists(target);
        }
    }
}
```

虽然这里用小文本方便观察，相同复制逻辑也适用于二进制文件。不要逐块把 byte[] 转为 String 后再拼接：多字节字符可能跨缓冲块边界。写入默认覆盖已存在文件，true 才是追加；不会自动创建缺失的父目录。

### 7.2 字符流：显式编码读取文本

```java
import java.io.FileReader;
import java.io.FileWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public class CharacterStreamDemo {
    public static void main(String[] args) throws Exception {
        Path path = Files.createTempFile("stream-text-", ".txt");
        try {
            // Charset 构造器要求 Java 11+；写入文件内容为 你好Java
            try (FileWriter writer = new FileWriter(path.toFile(), StandardCharsets.UTF_8)) {
                writer.write("你好");
                writer.append("Java");
            }
            StringBuilder text = new StringBuilder();
            try (FileReader reader = new FileReader(path.toFile(), StandardCharsets.UTF_8)) {
                char[] buffer = new char[3];
                int length;
                while ((length = reader.read(buffer)) != -1) {
                    text.append(buffer, 0, length);
                }
            }
            System.out.println(text); // 输出：你好Java
            System.out.println(text.length()); // 输出：6
            System.out.println(Files.size(path)); // 输出：10
        } finally {
            Files.deleteIfExists(path);
        }
    }
}
```

6 是 UTF-16 单元数量，10 是 UTF-8 文件字节数；部分 emoji 占两个 char。Java 8 指定编码时，可用 InputStreamReader / OutputStreamWriter 包装字节流。字符流必须匹配文件编码，否则可能乱码。

`flush()` 把缓冲内容推向底层而不关闭流；close 会处理 writer 缓冲并释放资源。flush 不等于保证物理落盘。BufferedReader 的 readLine 读一行，返回内容不带换行符，文件结束返回 null。

### 7.3 Files.lines：文件按行接入 Stream

```java
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public class FileLinesDemo {
    public static void main(String[] args) throws Exception {
        Path path = Files.createTempFile("stream-lines-", ".txt");
        try {
            Files.writeString(path, "Java\n\nSpring\nIO\n", StandardCharsets.UTF_8);
            try (Stream<String> lines = Files.lines(path, StandardCharsets.UTF_8)) {
                List<String> result = lines.filter(line -> !line.isBlank())
                    .map(String::length)
                    .map(length -> "长度=" + length)
                    .collect(Collectors.toList());
                System.out.println(result); // 输出：[长度=4, 长度=6, 长度=2]
            }
        } finally {
            Files.deleteIfExists(path);
        }
    }
}
```

Files.lines 由 IO 资源支撑，应显式关闭。它按需读取，但最终 collect 仍会把结果放入内存，大文件不能因为用了 Stream 就忽略内存占用。isBlank、Files.writeString/readString 要求 Java 11+。

## 8. Properties：配置集合及四个 load/store 方法

Properties 位于 java.util，适合字符串键值配置。使用 setProperty / getProperty，避免用 put 混入非字符串值。它不是泛型类，也不是 YAML 或 JSON 解析器。

| 方法 | 方向 | 编码规则 |
| --- | --- | --- |
| `void load(InputStream inStream)` | 字节流 → 当前 Properties | 按 ISO-8859-1 解码；非该字符集内容可用 Unicode 转义 |
| `void load(Reader reader)` | 字符流 → 当前 Properties | 字节解码由 Reader 决定，例如显式 UTF-8 |
| `void store(OutputStream out, String comments)` | 当前 Properties → 字节流 | 使用 ISO-8859-1，必要字符写为 Unicode 转义 |
| `void store(Writer writer, String comments)` | 当前 Properties → 字符流 | 字符编码由 Writer 决定，例如 UTF-8 |

四个方法都返回 void，但作用方向相反：**load 是读入集合，store 是把集合写出去**。调用者负责关闭传入的资源。load 会合并到已有配置，相同键覆盖，不会先清空。

### 8.1 字节流版本：store(OutputStream) + load(InputStream)

```java
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Properties;

public class PropertiesBytesDemo {
    public static void main(String[] args) throws Exception {
        Properties source = new Properties();
        source.setProperty("app.name", "学习笔记");
        source.setProperty("server.port", "8080");
        System.out.println(source.getProperty("missing", "default")); // 输出：default

        byte[] saved;
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            source.store(out, "demo");
            saved = out.toByteArray();
        }
        String encoded = new String(saved, StandardCharsets.ISO_8859_1);
        System.out.println(encoded.contains("\\u")); // 输出：true
        // 中文被写成 Unicode 转义；不直接打印文件，因为 store 会包含变化的时间注释
        Properties loaded = new Properties();
        try (ByteArrayInputStream in = new ByteArrayInputStream(saved)) {
            loaded.load(in);
        }
        System.out.println(loaded.getProperty("app.name")); // 输出：学习笔记
        System.out.println(Integer.parseInt(loaded.getProperty("server.port"))); // 输出：8080
    }
}
```

这里使用内存字节流便于完整演示四种重载的区别。替换为 FileInputStream / FileOutputStream 就可读写文件，编码规则保持不变。不要把普通 UTF-8 中文文件直接交给 load(InputStream)。

### 8.2 字符流版本：store(Writer) + load(Reader)

```java
import java.io.FileReader;
import java.io.FileWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import java.util.TreeSet;

public class PropertiesCharactersDemo {
    public static void main(String[] args) throws Exception {
        Path path = Files.createTempFile("stream-config-", ".properties");
        try {
            Properties source = new Properties();
            source.setProperty("app.name", "学习笔记");
            source.setProperty("server.port", "8080");
            try (FileWriter writer = new FileWriter(path.toFile(), StandardCharsets.UTF_8)) {
                source.store(writer, "demo");
            }
            String text = Files.readString(path, StandardCharsets.UTF_8);
            System.out.println(text.contains("app.name=学习笔记")); // 输出：true
            Properties loaded = new Properties();
            loaded.setProperty("keep", "old");
            loaded.setProperty("server.port", "9000");
            try (FileReader reader = new FileReader(path.toFile(), StandardCharsets.UTF_8)) {
                loaded.load(reader);
            }
            System.out.println(loaded.getProperty("app.name")); // 输出：学习笔记
            System.out.println(loaded.getProperty("server.port")); // 输出：8080
            System.out.println(loaded.getProperty("keep")); // 输出：old
            System.out.println(new TreeSet<>(loaded.stringPropertyNames())); // 输出：[app.name, keep, server.port]
        } finally {
            Files.deleteIfExists(path);
        }
    }
}
```

实际文件含 app.name 和 server.port 两个键值对，以及注释和生成时间；不保证键顺序。重复运行 store 生成的完整文本未必相同，验证时应比较读取后的属性值。参考：[Properties 官方 API 与编码约定](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Properties.html)。

## 9. Hutool：常用静态工具方法

Hutool 不是 JDK 自带，需要依赖。本章用本机已有的 **Hutool 5.8.40** 验证，固定版本方便复现，不代表最新版。已有项目优先沿用统一的依赖管理。

```xml
<dependency>
    <groupId>cn.hutool</groupId>
    <artifactId>hutool-all</artifactId>
    <version>5.8.40</version>
</dependency>
```

| 工具 | 常用静态方法 | 场景 |
| --- | --- | --- |
| StrUtil | isBlank、isEmpty、format、toUnderlineCase | 判空、格式化、命名转换 |
| Convert | toInt、toBool | 类型转换及默认值 |
| CollUtil | newArrayList、isEmpty、join、distinct | 集合创建、判空、拼接、去重 |
| NumberUtil | add、round | 数字运算和舍入 |
| DateUtil | format、offsetDay | 旧 Date 类型的日期工具 |
| JSONUtil | toJsonStr、parseObj | JSON 转换 |
| FileUtil | writeUtf8String、appendUtf8String、readUtf8String | 小文本文件读写 |
| IoUtil | copy | 输入输出流复制 |

### 9.1 字符串、转换、集合与数字

```java
import cn.hutool.core.util.StrUtil;
import cn.hutool.core.convert.Convert;
import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.util.NumberUtil;
import java.math.BigDecimal;
import java.util.List;

public class HutoolCommonDemo {
    public static void main(String[] args) {
        System.out.println(StrUtil.isBlank(null)); // 输出：true
        System.out.println(StrUtil.isBlank(" \t")); // 输出：true
        System.out.println(StrUtil.isEmpty(" ")); // 输出：false
        System.out.println(StrUtil.format("用户={}，数量={}", "Tom", 3)); // 输出：用户=Tom，数量=3
        System.out.println(StrUtil.toUnderlineCase("userName")); // 输出：user_name
        System.out.println(Convert.toInt("123")); // 输出：123
        System.out.println(Convert.toInt("abc", 0)); // 输出：0
        System.out.println(Convert.toBool("true")); // 输出：true

        List<String> names = CollUtil.newArrayList("Tom", "Amy", "Tom");
        System.out.println(CollUtil.isEmpty(names)); // 输出：false
        System.out.println(CollUtil.join(names, ",")); // 输出：Tom,Amy,Tom
        System.out.println(CollUtil.distinct(names)); // 输出：[Tom, Amy]
        System.out.println(NumberUtil.add(new BigDecimal("0.1"), new BigDecimal("0.2"))); // 输出：0.3
        System.out.println(NumberUtil.round(new BigDecimal("3.145"), 2)); // 输出：3.15
    }
}
```

Convert 的默认值方便容错，但不能代替必填参数校验；把非法数量悄悄变成 0 可能导致业务错误。数字运算要区分不同重载的返回类型，金额优先使用 BigDecimal。集合工具仍受输入集合及对象 equals/hashCode 规则约束。参考：[Hutool CollUtil](https://plus.hutool.cn/apidocs/cn/hutool/core/collection/CollUtil.html)。

### 9.2 日期和 JSON

```java
import cn.hutool.core.date.DateTime;
import cn.hutool.core.date.DateUtil;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import java.util.Collections;
import java.util.TimeZone;

public class HutoolDateJsonDemo {
    public static void main(String[] args) {
        DateTime date = new DateTime(0L, TimeZone.getTimeZone("Asia/Shanghai"));
        System.out.println(DateUtil.format(date, "yyyy-MM-dd HH:mm:ss")); // 输出：1970-01-01 08:00:00
        System.out.println(DateUtil.format(DateUtil.offsetDay(date, 1), "yyyy-MM-dd HH:mm:ss")); // 输出：1970-01-02 08:00:00
        System.out.println(JSONUtil.toJsonStr(Collections.singletonMap("name", "Tom"))); // 输出：{"name":"Tom"}
        JSONObject object = JSONUtil.parseObj("{\"name\":\"Tom\",\"age\":18}");
        System.out.println(object.getStr("name")); // 输出：Tom
        System.out.println(object.getInt("age")); // 输出：18
    }
}
```

固定时刻、指定时区是为了让输出可复现；现实业务的“当天”需要先明确时区。DateTime 与不可变的 java.time 类型不同。已有项目若统一使用 Jackson，不要随意混用 JSON 库导致日期、null 或数字规则不一致。

### 9.3 FileUtil 和 IoUtil

```java
import cn.hutool.core.io.FileUtil;
import cn.hutool.core.io.IoUtil;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public class HutoolIoDemo {
    public static void main(String[] args) throws Exception {
        Path path = Files.createTempFile("hutool-stream-", ".txt");
        try {
            FileUtil.writeUtf8String("你好", path.toFile()); // 覆盖写：文件内容 你好
            FileUtil.appendUtf8String("Java", path.toFile()); // 追加写：文件内容 你好Java
            System.out.println(FileUtil.readUtf8String(path.toFile())); // 输出：你好Java
            System.out.println(FileUtil.extName("report.xlsx")); // 输出：xlsx
            System.out.println(FileUtil.mainName("report.xlsx")); // 输出：report
        } finally {
            Files.deleteIfExists(path);
        }
        try (ByteArrayInputStream in = new ByteArrayInputStream("ABC".getBytes(StandardCharsets.UTF_8));
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            long copied = IoUtil.copy(in, out);
            System.out.println(copied); // 输出：3
            System.out.println(new String(out.toByteArray(), StandardCharsets.UTF_8)); // 输出：ABC
        }
    }
}
```

IoUtil.copy 的这个重载不替调用者关闭输入输出流，仍使用 try-with-resources。FileUtil.readUtf8String 适合小文件，会把完整文本放进内存；大文件使用流。上传场景不能直接信任客户端文件名或仅靠扩展名判断文件类型。参考：[Hutool FileUtil](https://plus.hutool.cn/apidocs/cn/hutool/core/io/FileUtil.html)。

## 10. 复习时先记这些

| 需求 | 对应写法 |
| --- | --- |
| List、Set 开流 | collection.stream() |
| Map 处理键值对 | map.entrySet().stream() |
| 数组开流 | Arrays.stream(array) |
| 零散数据开流 | Stream.of(a, b, c) |
| 筛选、转换、去重 | filter、map、distinct |
| 拼接两个流 | Stream.concat(a, b) |
| 收集列表 | collect(Collectors.toList()) |
| 收集 Map | collect(Collectors.toMap(keyMapper, valueMapper))，考虑重复键 |
| 简写已有方法调用 | 类名 / 对象 :: 方法名 |
| 任意文件复制 | 字节输入流 → 字节输出流 |
| 文本内容处理 | 指定编码的 Reader / Writer |
| Properties 读入 / 写出 | load / store；字节版本注意 ISO-8859-1 |

终结操作有的有返回值、有的没有；Stream 管道不等于深拷贝；输出写入默认可能覆盖文件。把这些边界与方法名一起记住，比只背 API 更有用。
