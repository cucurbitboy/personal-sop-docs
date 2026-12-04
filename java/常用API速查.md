---
created: 2026-12-02
---

# Java 常用 API 速查（含 Web 开发）

配套练习：[Java 常用 API 与 IO 示例笔记](./常用API与IO示例笔记.md)，逐项提供运行示例与输出。

目标：读到别人封装好的类和方法时，能立刻判断“做什么、返回什么、有什么坑”。先记高频用法，不必一次背完所有重载。

版本约定：JDK 部分以 Java 8 为基础，较新方法标注版本；Web 示例按 Java 17 + Spring Boot 3 / Spring Framework 6 + Jackson 2 编写。项目版本不同，先看 `pom.xml`，不要混用包名。代码块是独立片段；方法调用放在方法内，注明上下文的片段依赖项目中的变量。

## 1. 先记住包、导入和调用方式

- `java.lang` 下的类自动导入：`String`、`StringBuilder`、`StringBuffer`、`Math`、`System`、`Runtime`、`Integer`、`Long`、`Object` 等可以直接写类名。
- 自动导入不包含子包，例如 `java.lang.reflect.Method` 仍需导入。
- `import` 只是让你能使用简短类名，不会安装第三方库；Spring、Jackson 等必须先有 Maven/Gradle 依赖。
- 静态方法用 `类名.方法()`，如 `Integer.parseInt("123")`；实例方法用 `对象.方法()`，如 `"abc".substring(1)`。
- `import java.util.*` 不会导入 `java.util.stream.Collectors` 等子包。

| 场景 | 常用类 | 包 / 来源 |
| --- | --- | --- |
| 字符串拼接 | `StringBuilder`、`StringBuffer` | `java.lang`，不必导入 |
| 带分隔符拼接 | `StringJoiner` | `java.util` |
| 集合、空值工具 | `List`、`Map`、`Set`、`Objects`、`Optional` | `java.util` |
| 流收集 | `Collectors` | `java.util.stream` |
| 精确小数 | `BigDecimal`、`RoundingMode` | `java.math` |
| 新日期时间 | `LocalDate`、`LocalDateTime`、`Instant` | `java.time` |
| 时间格式化 | `DateTimeFormatter` | `java.time.format` |
| 老日期时间 | `Date`、`Calendar` / `SimpleDateFormat` | `java.util` / `java.text` |
| 文件 | `Files`、`Path`、`Paths` | `java.nio.file` |
| Spring 工具 | `StringUtils`、`CollectionUtils` | `org.springframework.util` |
| JSON 转换 | `ObjectMapper` | Jackson 2：`com.fasterxml.jackson.databind` |

## 2. String：比较、截取、查找、转换【优先记】

### 2.1 三个重点：equals、equalsIgnoreCase、substring

```java
String s = "JavaWeb";
s.equals("javaweb");           // false：内容相等，区分大小写
s.equalsIgnoreCase("javaweb"); // true：忽略大小写比较
s.substring(0, 4);             // "Java"：从 0 开始，包含 start，不包含 end
s.substring(4);                // "Web"：从索引 4 到结尾
s.substring(4, 4);             // ""：起止相等得到空字符串
```

口诀：**从 0 开始，左闭右开 `[start, end)`，长度是 `end - start`。** 必须满足 `0 <= start <= end <= length()`，否则抛越界异常。Java 的字符串索引按 UTF-16 单元计算，部分 emoji 占两个位置。

内容比较用 `equals`；`==` 比较引用。`s` 为 `null` 时不能调用实例方法；已知常量可写 `"OK".equals(s)`，两个都可能为空时用 `Objects.equals(a, b)`。

### 2.2 高频方法表

| 方法 | 示例 → 结果 | 记忆点 |
| --- | --- | --- |
| `length()` | `"abc".length()` → `3` | 字符串长度用方法；数组是 `.length` |
| `isEmpty()` | `"".isEmpty()` → `true` | 只看长度；`" "` 不为空 |
| `isBlank()`【11+】 | `" \t".isBlank()` → `true` | 空串或全为空白；不处理 null |
| `contains(text)` | `"JavaWeb".contains("Web")` → `true` | 区分大小写 |
| `startsWith` / `endsWith` | `"a.png".endsWith(".png")` → `true` | 判断前缀 / 后缀 |
| `indexOf` / `lastIndexOf` | `"a-b-c".lastIndexOf("-")` → `3` | 找不到返回 `-1` |
| `charAt(index)` | `"abc".charAt(1)` → `'b'` | 返回 `char` |
| `trim()` | `" a ".trim()` → `"a"` | 去两端不大于 U+0020 的字符 |
| `strip()`【11+】 | `" a ".strip()` → `"a"` | 按 Unicode 空白规则去两端空白 |
| `replace(old, new)` | `"a.b".replace(".", "-")` → `"a-b"` | 普通文本替换 |
| `split(regex)` | `"a,b".split(",")` → 字符串数组 | 参数是正则 |
| `String.join` | `String.join(",", "a", "b")` → `"a,b"` | 数组 / Iterable 也可拼接 |
| `String.valueOf` | `String.valueOf(123)` → `"123"` | 转字符串 |
| `String.format` | `String.format("id=%d", 12)` → `"id=12"` | `%s` 字符串、`%d` 整数、`%.2f` 小数 |

补充：`toLowerCase(Locale.ROOT)` / `toUpperCase(Locale.ROOT)` 适合不依赖用户语言的标识符转换，`Locale` 来自 `java.util`。

易错点：String 不可变，`s.trim()` 不会修改 `s`，要接收返回值。`replaceAll`、`matches` 和 `split` 都使用正则；`matches` 要求整个字符串匹配。按点切分写 `split("\\.")`；保留末尾空项写 `"a,b,".split(",", -1)`。`String.valueOf((Object) null)` 得到文字 `"null"`，不是空串。

参考：[String 官方 API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html)。

## 3. StringBuilder、StringBuffer、StringJoiner【优先记】

| 类 | 用在什么地方 | 关键区别 |
| --- | --- | --- |
| `StringBuilder` | 循环中大量拼接 | 可变、非线程安全，方法内局部使用很常见 |
| `StringBuffer` | 阅读老代码、需要同步的拼接 | 主要操作方法有同步；多个调用组成的业务操作仍不自动保证原子性 |
| `StringJoiner` | 逗号分隔、前后加括号 | Java 8+，需 `import java.util.StringJoiner` |

```java
StringBuilder sb = new StringBuilder();
sb.append("id=").append(12).append(",name=").append("Tom");
String text = sb.toString(); // "id=12,name=Tom"

StringBuilder demo = new StringBuilder("abc");
demo.insert(1, "X"); // aXbc
demo.delete(1, 2);   // abc；左闭右开
demo.reverse();      // cba
demo.setLength(0);   // 清空
```

```java
import java.util.StringJoiner;

StringJoiner joiner = new StringJoiner(",", "[", "]");
joiner.add("Java").add("Spring");
String result = joiner.toString(); // "[Java,Spring]"
```

少量固定拼接直接用 `+` 很清楚；循环累加用 Builder。拼 SQL 时不能把用户输入直接拼进去，应使用参数绑定。

## 4. 数字转换、Math、System、Runtime

| 调用 | 返回 / 作用 | 注意 |
| --- | --- | --- |
| `Integer.parseInt("123")` | 基本类型 `int` | 非法文本、超范围抛 `NumberFormatException` |
| `Integer.valueOf("123")` | 包装类型 `Integer` | 包装对象比较内容用 `equals` |
| `Long.parseLong("123")` | 基本类型 `long` | 常见于 ID 转换 |
| `Double.parseDouble("1.5")` | `double` | 金额用 BigDecimal |
| `Boolean.parseBoolean("true")` | `true` | 只有忽略大小写的 true 为真，`"1"` 为 false |
| `Math.max(a, b)` / `min(a, b)` | 最大 / 最小值 | 常用于限制范围 |
| `Math.abs(-3)` | `3` | 整数最小值取绝对值仍会溢出 |
| `Math.ceil(2.1)` / `floor(2.9)` | `3.0` / `2.0` | 返回 double |
| `Math.round(2.5)` | `3L` | `round(-1.5)` 为 `-1L`，别套用所有财务舍入规则 |
| `System.currentTimeMillis()` | 当前 epoch 毫秒 | 不是秒 |
| `System.nanoTime()` | 测量耗时的计数值 | 用两次差值，不能当日期时间戳 |
| `System.getenv("APP_ENV")` | 环境变量 | 未设置通常返回 null |
| `System.getProperty("java.version")` | JVM 系统属性 | 与环境变量不同 |
| `Runtime.getRuntime().availableProcessors()` | JVM 可用处理器数 | 了解即可 |

`Integer` 等包装类型为 null 时拆箱会抛 `NullPointerException`。`System.exit` 会终止 JVM，不能用于结束一次 Web 请求；`Runtime.exec` 是启动外部进程，普通业务无需记忆。

## 5. BigDecimal：金额计算【优先记】

记住：**字符串构造，运算接收返回值，除法指定精度和舍入，数值比较用 compareTo。**

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

BigDecimal price = new BigDecimal("19.90");
BigDecimal total = price.multiply(new BigDecimal("3")); // 59.70
BigDecimal payable = total.subtract(new BigDecimal("5")); // 54.70
BigDecimal average = payable.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP); // 18.23
String display = average.toPlainString(); // "18.23"
```

| API | 作用 / 注意 |
| --- | --- |
| `add` / `subtract` / `multiply` / `divide` | 加减乘除；不会修改原对象 |
| `setScale(2, RoundingMode.HALF_UP)` | 保留两位小数，按指定规则舍入 |
| `compareTo(other)` | 返回负数、0、正数表示小于、等于、大于 |
| `equals(other)` | 同时比较数值和 scale：`1.0` 与 `1.00` 不相等 |
| `toPlainString()` | 不使用科学计数法的文本 |
| `intValueExact()` | 转整数；丢失信息或越界时抛异常 |

避免 `new BigDecimal(0.1)`，它会保留 double 的二进制近似误差。已有 double 可用 `BigDecimal.valueOf(value)`，但无法修复之前浮点运算产生的误差。`1 / 3` 若不指定舍入可能抛异常；除数为零仍会报错。舍入规则以业务约定为准。

参考：[BigDecimal 官方 API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/math/BigDecimal.html)。

## 6. 日期时间：新代码优先 java.time【优先记】

### 6.1 类型怎么选

| 类型 | 表达什么 | 场景 |
| --- | --- | --- |
| `LocalDate` | 日期，无时间 / 时区 | 生日、账单日期 |
| `LocalTime` | 时间，无日期 / 时区 | 每天的营业时间 |
| `LocalDateTime` | 日期 + 时间，无时区 | 本地预约时间；不能直接认定为全球唯一时刻 |
| `Instant` | 时间线上的瞬间 | 事件记录、时间戳 |
| `ZonedDateTime` / `OffsetDateTime` | 含时区 / 偏移的日期时间 | 跨时区展示、接口时间 |
| `Duration` / `Period` | 时分秒时长 / 年月日间隔 | 超时 / 日历日期差 |

### 6.2 解析、格式化、加减、比较

```java
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;
import java.time.temporal.ChronoUnit;

LocalDate date = LocalDate.parse("2026-12-02");
LocalDate next = date.plusDays(7); // 2026-12-09，原 date 不变
boolean earlier = date.isBefore(next); // true
long days = ChronoUnit.DAYS.between(date, next); // 7

DateTimeFormatter formatter = DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ss")
    .withResolverStyle(ResolverStyle.STRICT);
LocalDateTime time = LocalDateTime.parse("2026-12-02 09:30:00", formatter);
String text = time.format(formatter);
LocalDateTime yesterday = time.minusDays(1);
long minutes = Duration.between(time, time.plusHours(2)).toMinutes(); // 120

ZoneId zone = ZoneId.of("Asia/Shanghai");
long millis = time.atZone(zone).toInstant().toEpochMilli();
LocalDateTime restored = Instant.ofEpochMilli(millis).atZone(zone).toLocalDateTime();
```

常见的 `now()` 使用系统默认时区（Instant 除外）；业务依赖时区时显式传 `ZoneId`。`Period.between(a, b).getDays()` 只是日期间隔中的“天”分量，跨月总天数用 `ChronoUnit.DAYS.between`。

格式口诀：**`MM` 月，`mm` 分，`HH` 24 小时，`hh` 12 小时，`dd` 月内日，`ss` 秒。** `YYYY` 是基于周的年，年末年初可能出错；现代 API 严格解析可用 `uuuu`，常见代码中的 `yyyy` 是纪元年。`DateTimeFormatter` 不可变且线程安全，可复用。参考：[官方格式字符与解析规则](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/format/DateTimeFormatter.html)。

### 6.3 老 API：看懂即可

```java
import java.util.Date;
import java.util.Calendar;
import java.util.TimeZone;
import java.text.SimpleDateFormat;

Date now = new Date();
long millis = now.getTime(); // epoch 毫秒
SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
sdf.setTimeZone(TimeZone.getTimeZone("Asia/Shanghai"));
sdf.setLenient(false);
String text = sdf.format(now);
// sdf.parse(text) 返回 Date；需要处理 / 声明 ParseException

Calendar calendar = Calendar.getInstance();
calendar.set(2026, Calendar.DECEMBER, 2); // 月份从 0 开始，DECEMBER 为 11
calendar.add(Calendar.DAY_OF_MONTH, 7);
Date later = calendar.getTime();

Date legacy = Date.from(java.time.Instant.now());
java.time.Instant instant = legacy.toInstant();
```

`Date` 表示时刻，本身不保存时区；展示由格式化器决定。`Date`、`Calendar` 可变；`SimpleDateFormat` 非线程安全，不要作为共享单例字段给并发请求使用。

## 7. List、Set、Map、Arrays、Collections【优先记】

| API | 用途 / 返回值 | 陷阱 |
| --- | --- | --- |
| `list.add(x)` / `get(i)` / `set(i, x)` | 增加 / 按索引取值 / 替换 | 索引从 0 开始 |
| `list.size()` / `isEmpty()` / `contains(x)` | 大小 / 是否为空 / 包含元素 | list 为 null 仍会报错 |
| `list.remove(i)` / `remove(obj)` | 删除索引 / 删除匹配元素 | `List<Integer>` 用 `remove(Integer.valueOf(1))` 删除值 1 |
| `list.subList(start, end)` | 左闭右开的子列表视图 | 与原列表关联；需独立列表时用 `new ArrayList<>(...)` |
| `set.add(x)` | 新增成功 true，已有则 false | 去重依赖 equals / hashCode |
| `map.put(k, v)` / `get(k)` | 写入 / 读取 | put 返回旧值；get 为 null 可能是不存在或值为 null |
| `map.getOrDefault(k, fallback)` | 键不存在时取默认值 | 已有键映射到 null 时仍返回 null |
| `map.containsKey(k)` / `remove(k)` | 是否存在键 / 删除键值对 | 不用 get != null 代替所有存在性判断 |
| `map.computeIfAbsent(k, fn)` | 不存在或值为 null 时计算 | 回调返回 null 时不会建立非 null 映射 |
| `map.merge(k, v, fn)` | 有非 null 旧值时合并，否则放入 v | 常用于计数 |
| `Arrays.toString(array)` | 数组内容转文本 | 多维数组用 `deepToString` |
| `Arrays.sort(array)` | 原地排序 | 修改数组 |
| `Collections.sort(list)` / `reverse(list)` | 原地排序 / 反转 | 列表须支持对应修改 |

```java
import java.util.*;

List<String> names = new ArrayList<>(Arrays.asList("Tom", "Amy", "Tom"));
Set<String> unique = new LinkedHashSet<>(names); // 按插入顺序去重
names.removeIf(name -> name.startsWith("T"));
names.sort(Comparator.naturalOrder());

Map<String, Integer> counts = new HashMap<>();
counts.merge("Java", 1, Integer::sum); // Java -> 1
counts.merge("Java", 1, Integer::sum); // Java -> 2
counts.forEach((key, value) -> System.out.println(key + ":" + value));
```

`HashMap` / `HashSet` 不保证遍历顺序；需要插入顺序可用 `LinkedHashMap` / `LinkedHashSet`。普通集合并非自动线程安全。

- `Arrays.asList(...)` 长度固定，可 set，不能 add/remove；传 `int[]` 得到的是包含一个数组元素的列表。
- `List.of`、`Set.of`、`Map.of`【9+】不可修改且不接受 null；Set.of 拒绝重复元素，Map.of 拒绝重复键。
- 需要修改时显式 `new ArrayList<>(原集合)`。不要边增强 for 遍历边直接 remove，使用 `removeIf` 或迭代器。

## 8. Stream、Collectors、Optional、Objects【优先记】

### 8.1 集合流水线

| API | 记忆方式 |
| --- | --- |
| `filter` | 筛选，保留满足条件的元素 |
| `map` / `flatMap` | 转换每项 / 转换后展开多层流 |
| `distinct` / `sorted` | 去重 / 排序 |
| `skip` / `limit` | 跳过前 N 项 / 最多取 N 项；内存分页不等于数据库分页 |
| `anyMatch` / `allMatch` | 是否存在满足条件 / 是否全部满足 |
| `findFirst` / `count` | 第一项 Optional / 数量 long |
| `collect` | 收集到列表、Map 或分组结果 |

```java
import java.util.*;
import java.util.stream.Collectors;

List<String> raw = Arrays.asList(" Tom ", "Amy", "Tom", null, " ");
List<String> names = raw.stream()
    .filter(Objects::nonNull)
    .map(String::trim)
    .filter(s -> !s.isEmpty())
    .distinct()
    .sorted()
    .collect(Collectors.toCollection(ArrayList::new)); // 可修改的 [Amy, Tom]
String joined = names.stream().collect(Collectors.joining(",")); // Amy,Tom
Map<Integer, List<String>> grouped = names.stream()
    .collect(Collectors.groupingBy(String::length));
Map<String, Integer> lengths = names.stream()
    .collect(Collectors.toMap(s -> s, String::length, (oldValue, newValue) -> oldValue));
```

流只能消费一次；中间操作通常延迟到终止操作才执行。`toMap` 无合并函数时遇到重复键会抛异常。`Collectors.toList()` 不承诺列表实现和可修改性；`Stream.toList()`【16+】明确不可修改。要可修改集合，使用上例的 `toCollection(ArrayList::new)`。不要随意将 Web 业务切换为 `parallelStream()`，尤其是带数据库调用或共享状态的流程。参考：[Stream 官方 API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Stream.html)。

### 8.2 空值处理

```java
import java.util.Objects;
import java.util.Optional;

String input = null;
boolean same = Objects.equals(input, "Tom"); // false；两者都 null 则 true
String display = Objects.toString(input, ""); // null -> ""
String name = Optional.ofNullable(input)
    .map(String::trim)
    .filter(s -> !s.isEmpty())
    .orElse("匿名");
```

`Objects.requireNonNull(x, "提示")` 在 x 为 null 时抛异常；不负责判断空串。`Optional.of(x)` 不接受 null，`ofNullable(x)` 接受；`get()` 在无值时会抛异常。`orElse(expensive())` 总会计算参数，`orElseGet(() -> expensive())` 只在无值时计算；必填结果可用 `orElseThrow(() -> new IllegalArgumentException("缺少数据"))`。

## 9. 文件、编码、UUID【常用时查】

| API | 场景 | 包 / 注意 |
| --- | --- | --- |
| `Paths.get("data", "a.txt")` | 构建 Path | `java.nio.file.Paths` |
| `Files.exists(path)` / `createDirectories(path)` | 检查存在 / 创建多层目录 | `java.nio.file.Files`；实际操作仍可能失败 |
| `Files.readString(path, UTF_8)`【11+】 | 读取小文本文件 | 大文件不要一次全部读入 |
| `Files.writeString(path, text, UTF_8)`【11+】 | 写文本 | 默认创建或覆盖；IO 异常需处理 |
| `Files.copy(in, path)` | 输入流保存到文件 | 用 try-with-resources 关闭自己打开的流 |
| `StandardCharsets.UTF_8` | 明确字符编码 | `java.nio.charset` |
| `UUID.randomUUID().toString()` | 生成随机 UUID 字符串 | `java.util.UUID`；不表示权限或登录凭证 |
| `Base64.getEncoder().encodeToString(bytes)` | 二进制转文本 | `java.util.Base64`；编码不是加密 |
| `Base64.getDecoder().decode(text)` | 还原字节 | 非法内容可能抛异常 |

上传文件名由客户端提供，不直接当服务器路径。服务端生成文件名并限制落盘目录、大小与类型。

## 10. Spring 与常用第三方封装【Web 优先记】

### 10.1 判空、断言、属性复制

| API | 用途 | 导入 / 注意 |
| --- | --- | --- |
| `StringUtils.hasText(s)` | 非 null 且有非空白字符 | `org.springframework.util.StringUtils` |
| `StringUtils.hasLength(s)` | 非 null 且长度大于 0 | 空格字符串为 true |
| `CollectionUtils.isEmpty(list)` | null 或空集合为 true | `org.springframework.util.CollectionUtils`，也有 Map 重载 |
| `Assert.notNull(x, "提示")` | null 时抛 IllegalArgumentException | `org.springframework.util.Assert` |
| `Assert.hasText(s, "提示")` | 无有效文本时抛 IllegalArgumentException | 不会自动转换为 HTTP 400，需异常处理策略 |
| `BeanUtils.copyProperties(source, target)` | 按兼容的 Bean 属性复制 | `org.springframework.beans.BeanUtils` |

`copyProperties` 是浅复制，嵌套对象仍共享引用；同名兼容属性的 null 也会覆盖目标。它不是任意对象转换器，通常依赖 getter/setter。DTO 转实体时不要无差别复制客户端可控字段，重要字段显式赋值更清楚。Spring 的参数顺序是 **源、目标**，Apache Commons BeanUtils 的顺序不同。

同名类先看 import：Apache Commons Lang 的 `org.apache.commons.lang3.StringUtils.isBlank(s)` 对 null、空串、全空白返回 true；Spring 常用的 `hasText(s)` 判断“有有效文本”，方向相反。不要只记类名就套方法。

参考：[Spring StringUtils](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/util/StringUtils.html)、[Spring BeanUtils](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/beans/BeanUtils.html)。

### 10.2 Jackson：对象和 JSON 互转

下面假设在 Spring Bean 中通过构造器注入了已配置的 `ObjectMapper mapper`，且 `UserDto` 是项目里的 DTO。

```java
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;

// 方法内片段；读写 JSON 需要捕获或声明 JsonProcessingException
String json = mapper.writeValueAsString(dto); // 对象 -> JSON 文本
UserDto user = mapper.readValue(json, UserDto.class); // JSON -> 对象
List<UserDto> users = mapper.readValue(jsonArray, new TypeReference<List<UserDto>>() {});
JsonNode root = mapper.readTree("{\"name\":\"Tom\"}");
String name = root.path("name").asText(""); // 不存在时默认空串
```

记住：`writeValueAsString` 写出字符串，`readValue` 读成指定类型，`readTree` 读成节点。带泛型的 List 用 `TypeReference`，否则元素可能变成 Map。复用框架配置好的 mapper，有助于保持日期等规则一致；使用前配置完成，运行中不要随意修改共享配置。Jackson 3 的包名及配置存在变化，本节限定 Jackson 2。参考：[Jackson 官方说明](https://github.com/FasterXML/jackson-databind)。

### 10.3 Spring MVC：接口里天天见的封装

| API / 注解 | 作用 | 常见误区 |
| --- | --- | --- |
| `@RestController` | 控制器返回值写入响应体 | 不表示自动完成所有校验 |
| `@GetMapping` / `@PostMapping` | 路由和 HTTP 方法 | 包为 `org.springframework.web.bind.annotation` |
| `@RequestParam` | 查询参数 / 表单参数 | 不是读取任意 JSON 字段 |
| `@PathVariable` | 路径变量，如 `/users/{id}` | 与路径变量名对应 |
| `@RequestBody` | 请求体转换为对象 | JSON 通常交给消息转换器处理 |
| `@Valid` | 触发 Bean Validation | Boot 3 用 `jakarta.validation.Valid`，需验证依赖和约束 |
| `@NotNull` / `@NotBlank` / `@Size` | 非 null / 有非空白文本 / 长度范围 | `jakarta.validation.constraints`；NotBlank 用于字符序列 |
| `ResponseEntity.ok(body)` | HTTP 200 + 响应体 | `org.springframework.http.ResponseEntity` |
| `ResponseEntity.status(201).body(body)` | 自定义 HTTP 状态和响应体 | JSON 内的业务 code 不等于 HTTP 状态 |
| `ResponseEntity.noContent().build()` | HTTP 204，无响应体 | 删除成功等场景 |
| `ResponseEntity.notFound().build()` | HTTP 404 | 资源不存在 |
| `MultipartFile.isEmpty/getSize/getInputStream/transferTo` | 上传文件操作 | `org.springframework.web.multipart.MultipartFile`；大小单位字节 |

下面是独立控制器示例。Spring MVC 处理参数绑定，代码显式验证业务参数；不用自己从请求字符串中截取参数。

```java
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class GreetingController {
    @GetMapping("/greeting")
    public ResponseEntity<Map<String, String>> greeting(
            @RequestParam(name = "name", defaultValue = "访客") String name) {
        String normalized = name.strip(); // Java 11+
        if (normalized.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "名字不能为空"));
        }
        return ResponseEntity.ok(Map.of("message", "你好，" + normalized));
    }
}
```

请求 `/greeting?name=Tom` 得到 HTTP 200，响应体为 `{"message":"你好，Tom"}`。通常直接返回 DTO 或 Map，让框架序列化；无需先手动转 JSON 字符串。参考：[ResponseEntity 官方说明](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html)。

### 10.4 请求信息与日志

- `HttpServletRequest.getParameter("name")`：读取查询 / 表单参数，不会自动读取 JSON 属性。
- `getHeader("X-Request-Id")`：取请求头；`getRequestURI()`：取请求路径；`getSession()`：获取或创建会话，`getSession(false)` 才是不创建。
- Boot 3 / Spring 6 使用 `jakarta.servlet.http.HttpServletRequest`；老项目常见 `javax.servlet.http.HttpServletRequest`。
- SLF4J：`LoggerFactory.getLogger(当前类.class)` 创建日志对象，`log.info("userId={}", userId)` 用占位符，`log.error("处理失败", ex)` 保留异常堆栈。类在 `org.slf4j` 包，项目需日志实现；不要记录密码和令牌。

## 11. 一页记忆卡：看到需求就想到 API

| 需求 | 第一反应 |
| --- | --- |
| 比较两个可能为空的对象 | `Objects.equals(a, b)` |
| 忽略大小写比较文本 | `equalsIgnoreCase`，先保证调用对象非 null |
| 取第 start 到 end 前一位 | `substring(start, end)`，从 0 开始、左闭右开 |
| 判断用户是否真的填了内容 | Spring `StringUtils.hasText(s)` |
| 循环拼文本 / 带分隔符拼接 | `StringBuilder` / `StringJoiner`、`String.join` |
| 文本转数字 | `Integer.parseInt` / `Long.parseLong`，处理非法输入 |
| 金额计算 / 金额数值相等 | `BigDecimal` / `compareTo(...) == 0` |
| 字符串与日期互转 | `parse` / `format` + `DateTimeFormatter` |
| 时间戳与本地时间互转 | `Instant` + 明确的 `ZoneId` |
| 集合筛选、转换、汇总 | `filter` → `map` → `collect` |
| 按字段分组 / 转 Map | `groupingBy` / `toMap`，考虑重复键 |
| 空值给默认值 | `Optional.ofNullable(...).orElse(...)` |
| JSON 与对象互转 | `ObjectMapper.readValue` / `writeValueAsString` |
| 控制 HTTP 状态与响应体 | `ResponseEntity` |

复习时遮住右栏，能写出“方法名 + 一行示例 + 一个坑”就够了。先练第 2、3、5、6、7、8、10 节；Math、Runtime 和老日期 API 以能读懂为主。
