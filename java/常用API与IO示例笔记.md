---
created: 2026-12-03
---

# Java 常用 API 与 IO 示例笔记

上一篇：[Java 常用 API 速查（含 Web 开发）](./常用API速查.md)。本篇按“用途 → 示例 → 输出 → 易错点”展开，方便边运行边记忆。

运行约定：以 **JDK 17** 验证，现代日期 API 从 Java 8 开始可用；带 Charset 参数的 FileReader / FileWriter 构造方法要求 **Java 11+**。每个 Java 代码块独立使用：import 放在文件顶部，其余语句放入 `public static void main(String[] args) throws Exception`。实际业务应按场景处理异常，这里声明异常是为了突出 API。

输出均对应紧邻的代码块。时间示例尽量使用固定日期；当前时间和随机值只验证性质，不伪造固定结果。IO 示例在系统临时目录创建独立文件，运行结束删除；“文件内容”与“控制台输出”分别说明。

## 1. Math 类：数学运算

包：`java.lang`，无需导入；常用方法是静态方法，直接 `Math.方法()`。

| API | 用途 |
| --- | --- |
| `abs`、`max`、`min` | 绝对值、最大值、最小值 |
| `ceil`、`floor` | 向正无穷 / 负无穷取整，返回 double |
| `round` | 取最近整数，恰好在中间时朝正无穷方向取 |
| `pow`、`sqrt` | 幂、平方根 |
| `random` | 返回 `[0.0, 1.0)` 的 double |

```java
System.out.println(Math.abs(-8));
System.out.println(Math.max(3, 9));
System.out.println(Math.min(3, 9));
System.out.println(Math.ceil(2.1));
System.out.println(Math.floor(-2.1));
System.out.println(Math.round(2.5));
System.out.println(Math.round(-2.5));
System.out.println(Math.pow(2, 3));
System.out.println(Math.sqrt(16));
double random = Math.random();
System.out.println(random >= 0 && random < 1);
int dice = (int) (Math.random() * 6) + 1;
System.out.println(dice >= 1 && dice <= 6);
```

输出：

```text
8
9
3
3.0
-3.0
3
-2
8.0
4.0
true
true
```

注意：`Math.abs(Integer.MIN_VALUE)` 仍是负数，因为正数超出了 int 范围。`round` 不能直接代替业务约定的金额舍入；金额使用 BigDecimal。Math.random 不适合生成安全令牌。

## 2. System 类：时间、数组复制、系统信息

包：`java.lang`，无需导入。

| API | 用途 |
| --- | --- |
| `currentTimeMillis()` | 当前时刻距 epoch 的毫秒数 |
| `nanoTime()` | 取计时值，用两次差值测量耗时，不是日期时间戳 |
| `arraycopy(src, srcPos, dest, destPos, length)` | 从源数组复制指定数量元素到目标数组 |
| `getProperty(key, defaultValue)` | JVM 系统属性，找不到返回默认值 |
| `getenv(name)` | 环境变量，找不到通常返回 null |
| `exit(status)` | 结束整个 JVM；0 通常表示正常退出 |

```java
import java.util.Arrays;

int[] source = {10, 20, 30, 40};
int[] target = {0, 0, 0, 0, 0};
System.arraycopy(source, 1, target, 2, 2);
System.out.println(Arrays.toString(target));
System.setProperty("api.note.mode", "demo");
System.out.println(System.getProperty("api.note.mode", "unknown"));
System.clearProperty("api.note.mode");
System.out.println(System.getProperty("api.note.mode", "unknown"));
long start = System.nanoTime();
long elapsed = System.nanoTime() - start;
System.out.println(elapsed >= 0);
long millis = System.currentTimeMillis();
System.out.println(java.time.Instant.ofEpochMilli(millis).toEpochMilli() == millis);
```

输出：

```text
[0, 0, 20, 30, 0]
demo
unknown
true
true
```

`arraycopy` 的最后一个参数是**数量**，不是结束下标；数组类型、范围不合法会抛异常。`System.getProperty("java.version")` 会返回当前 JDK 版本，`System.getenv("PATH")` 返回当前环境配置，因此不列固定值。`System.exit(0)` 无返回值，会结束程序，Web 接口中不要用它结束请求。`System.gc()` 只是建议回收，不能保证立即执行。

## 3. 包装类：基本类型和对象之间转换

| 基本类型 | 包装类 | 基本类型 | 包装类 |
| --- | --- | --- | --- |
| byte | Byte | short | Short |
| int | Integer | long | Long |
| float | Float | double | Double |
| char | Character | boolean | Boolean |

均在 `java.lang`。集合泛型只能使用引用类型，例如 `List<Integer>`，不能写 `List<int>`。

```java
Integer boxed = 12; // 自动装箱，相当于 Integer.valueOf(12)
int unboxed = boxed; // 自动拆箱，相当于 boxed.intValue()
System.out.println(unboxed);
System.out.println(Integer.parseInt("123") + 1); // String -> int
System.out.println(Integer.valueOf("123").equals(123)); // String -> Integer
System.out.println(Long.parseLong("10000000000"));
System.out.println(Double.parseDouble("3.5") + 1);
System.out.println(Boolean.parseBoolean("TRUE"));
System.out.println(Boolean.parseBoolean("1"));
System.out.println(Integer.toString(42));
System.out.println(Integer.parseInt("ff", 16)); // 按十六进制解析
System.out.println(Integer.toHexString(255));
System.out.println(Integer.compare(3, 5));
System.out.println(Character.isDigit('8'));
System.out.println(Character.toUpperCase('a'));
System.out.println(Integer.valueOf(1).equals(Long.valueOf(1)));
```

输出：

```text
12
124
true
10000000000
4.5
true
false
42
255
ff
-1
true
A
false
```

记忆：`parseXxx` 返回基本类型，`valueOf` 返回包装对象。非法或超范围文本会导致数字解析异常；Boolean.parseBoolean 只有忽略大小写的 `true` 才返回 true。包装类比较内容不要依赖 `==` 和缓存；不同类型包装对象的 equals 也不相等。null 拆箱会抛 NullPointerException。

## 4. BigDecimal 类：精确小数与金额

包：`java.math`。用字符串构造，方法调用返回新对象，原对象不变。

```java
import java.math.BigDecimal;
import java.math.RoundingMode;

BigDecimal a = new BigDecimal("0.1");
BigDecimal b = new BigDecimal("0.2");
System.out.println(a.add(b));
System.out.println(new BigDecimal("10.00").subtract(new BigDecimal("2.50")));
System.out.println(new BigDecimal("19.90").multiply(new BigDecimal("3")));
System.out.println(BigDecimal.ONE.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP));
System.out.println(new BigDecimal("3.145").setScale(2, RoundingMode.HALF_UP));
System.out.println(new BigDecimal("3.145").setScale(2, RoundingMode.HALF_EVEN));
System.out.println(new BigDecimal("1.0").equals(new BigDecimal("1.00")));
System.out.println(new BigDecimal("1.0").compareTo(new BigDecimal("1.00")));
System.out.println(new BigDecimal("1E+3").toPlainString());
System.out.println(new BigDecimal("12.00").intValueExact());
System.out.println(a); // 原值没有改变
```

输出：

```text
0.3
7.50
59.70
0.33
3.15
3.14
false
0
1000
12
0.1
```

`compareTo` 为负数 / 0 / 正数表示小于 / 数值相等 / 大于；`equals` 还比较 scale。`HALF_UP` 在恰好一半时向远离零方向舍入，`HALF_EVEN` 在恰好一半时选择末位偶数。

不要写 `new BigDecimal(0.1)`；已有 double 可用 `BigDecimal.valueOf`，但不能修复此前浮点运算误差。不指定舍入做 `1 / 3` 会抛 ArithmeticException；`intValueExact()` 遇到小数损失或越界会抛异常，`intValue()` 则可能丢失信息。

## 5. Arrays 类：数组操作

包：`java.util.Arrays`。注意区分数组工具 Arrays 和集合工具 Collections。

```java
import java.util.Arrays;
import java.util.List;

int[] values = {3, 1, 2};
Arrays.sort(values); // 原地排序
System.out.println(Arrays.toString(values));
System.out.println(Arrays.binarySearch(values, 2));
System.out.println(Arrays.binarySearch(values, 4));
System.out.println(Arrays.toString(Arrays.copyOf(values, 5)));
System.out.println(Arrays.toString(Arrays.copyOfRange(values, 1, 3)));
System.out.println(Arrays.equals(values, new int[]{1, 2, 3}));
System.out.println(Arrays.deepToString(new int[][]{{1, 2}, {3, 4}}));
int[] filled = new int[3];
Arrays.fill(filled, 7);
System.out.println(Arrays.toString(filled));
List<String> list = Arrays.asList("A", "B");
list.set(0, "X");
System.out.println(list);
System.out.println(Arrays.stream(values).sum());
```

输出：

```text
[1, 2, 3]
1
-4
[1, 2, 3, 0, 0]
[2, 3]
true
[[1, 2], [3, 4]]
[7, 7, 7]
[X, B]
6
```

`binarySearch` 前提是按相同规则排好序；找不到返回 `-(插入位置) - 1`，不一定是 -1。`copyOfRange` 左闭右开；基本类型 int 扩容补 0，对象数组补 null。`Arrays.asList` 返回固定长度、与原数组关联的列表，可 set，不可 add/remove；传 int[] 时得到的是只有一个数组元素的列表。

## 6. Date 类：旧时间 API

包：`java.util.Date`，别误导入 `java.sql.Date`。Date 表示时间线上的瞬间，本身不包含时区。

```java
import java.util.Date;
import java.time.Instant;

Date start = new Date(0L); // epoch：1970-01-01T00:00:00Z
Date later = new Date(1000L);
System.out.println(start.getTime());
System.out.println(start.before(later));
System.out.println(later.after(start));
start.setTime(2000L); // Date 可变
System.out.println(start.getTime());
System.out.println(start.toInstant());
System.out.println(Date.from(Instant.parse("2026-12-03T00:00:00Z")).toInstant());
```

输出：

```text
0
true
true
2000
1970-01-01T00:00:02Z
2026-12-03T00:00:00Z
```

`new Date()` 是当前时刻；`new Date(long)` 参数是毫秒，不是秒。直接打印 Date 会按默认时区生成文本，结果随环境变化。旧的 getYear/getMonth 等方法已弃用，新代码优先 java.time。

## 7. SimpleDateFormat 类：旧日期格式化与解析

包：`java.text.SimpleDateFormat`。`format`：Date → 文本；`parse`：文本 → Date。

```java
import java.text.SimpleDateFormat;
import java.text.ParseException;
import java.util.Date;
import java.util.TimeZone;

SimpleDateFormat formatter = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
formatter.setTimeZone(TimeZone.getTimeZone("Asia/Shanghai"));
formatter.setLenient(false);
Date date = formatter.parse("2026-12-03 09:05:06");
System.out.println(formatter.format(date));
System.out.println(date.toInstant());
try {
    formatter.parse("2026-02-30 09:05:06");
} catch (ParseException ex) {
    System.out.println("非法日期");
}
```

输出：

```text
2026-12-03 09:05:06
2026-12-03T01:05:06Z
非法日期
```

`MM` 月、`mm` 分；`HH` 24 小时、`hh` 12 小时；`yyyy` 年、`dd` 月内日。不要用 `YYYY` 表示普通日历年。`setLenient(false)` 防止 2 月 30 日自动滚动到 3 月，但 parse(String) 仍可能接受尾随文本，完整输入校验还需检查解析位置或使用现代严格解析 API。SimpleDateFormat 非线程安全，不要让多个请求共享同一个实例。

## 8. LocalDateTime、LocalDate、LocalTime 类

包：`java.time`，Java 8+。三个类型都不可变，且**不带时区**；加减返回新对象。

| 类型 | 含义 | 常见方法 |
| --- | --- | --- |
| LocalDate | 年月日 | of、parse、now、plusDays、minusMonths、isBefore |
| LocalTime | 时分秒纳秒 | of、parse、now、plusMinutes、getHour |
| LocalDateTime | 日期 + 时间 | of、parse、now、plusHours、toLocalDate、toLocalTime |

```java
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

LocalDate date = LocalDate.of(2026, 12, 3); // 月份 1~12
System.out.println(date);
System.out.println(date.getYear());
System.out.println(date.getMonthValue());
System.out.println(date.getDayOfMonth());
System.out.println(date.getDayOfWeek());
System.out.println(date.plusDays(7));
System.out.println(date.minusMonths(1));
System.out.println(date.withDayOfMonth(1));
System.out.println(date.isBefore(LocalDate.parse("2027-01-01")));
System.out.println(LocalDate.of(2024, 1, 31).plusMonths(1));
LocalTime time = LocalTime.of(23, 50, 30);
System.out.println(time.plusMinutes(20)); // 只有时间，跨午夜不保留日期
System.out.println(time.getHour());
LocalDateTime dateTime = LocalDateTime.of(date, time);
System.out.println(dateTime);
System.out.println(dateTime.plusHours(2));
System.out.println(dateTime.toLocalDate());
System.out.println(dateTime.toLocalTime());
System.out.println(LocalDateTime.parse("2026-12-03T08:30:15"));
```

输出：

```text
2026-12-03
2026
12
3
THURSDAY
2026-12-10
2026-11-03
2026-12-01
true
2024-02-29
00:10:30
23
2026-12-03T23:50:30
2026-12-04T01:50:30
2026-12-03
23:50:30
2026-12-03T08:30:15
```

`now()` 取当前本地日期 / 时间，输出随运行时刻变化；业务需要固定时区时可传 `ZoneId.of("Asia/Shanghai")`。LocalDateTime 转时间戳必须指定时区或偏移，不能默认当成 UTC。月末加一个月会调整到目标月的有效末日，并不等同于加 30 天。

## 9. DateTimeFormatter 类：现代格式化与严格解析

包：`java.time.format`。不可变且线程安全，可作为常量复用。

```java
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;
import java.time.format.DateTimeParseException;

DateTimeFormatter formatter = DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ss")
    .withResolverStyle(ResolverStyle.STRICT);
LocalDateTime time = LocalDateTime.parse("2026-12-03 09:05:06", formatter);
System.out.println(time.format(formatter));
System.out.println(time.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("uuuu/MM/dd")
    .withResolverStyle(ResolverStyle.STRICT);
System.out.println(LocalDate.parse("2026/12/03", dateFormatter));
try {
    LocalDate.parse("2026/02/30", dateFormatter);
} catch (DateTimeParseException ex) {
    System.out.println("非法日期");
}
```

输出：

```text
2026-12-03 09:05:06
2026-12-03T09:05:06
2026-12-03
非法日期
```

现代 API 严格解析推荐 `uuuu`（年份），`yyyy` 是纪元年，`YYYY` 是基于周的年。默认解析策略 SMART 不等于严格校验；要求拒绝不存在的日期时显式用 STRICT。月份英文名称等需要固定语言时，给 ofPattern 传 Locale。

## 10. ChronoUnit 类：计算相差多少单位

准确地说它是枚举，包：`java.time.temporal.ChronoUnit`。`单位.between(start, end)` 计算完整单位数量，反向计算得到负数。

```java
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

LocalDate start = LocalDate.of(2026, 12, 3);
LocalDate end = LocalDate.of(2026, 12, 10);
System.out.println(ChronoUnit.DAYS.between(start, end));
System.out.println(ChronoUnit.DAYS.between(end, start));
System.out.println(ChronoUnit.WEEKS.between(start, end));
System.out.println(ChronoUnit.MONTHS.between(
    LocalDate.of(2026, 1, 31), LocalDate.of(2026, 2, 28)));
System.out.println(ChronoUnit.YEARS.between(
    LocalDate.of(2000, 12, 4), LocalDate.of(2026, 12, 3)));
LocalDateTime time = LocalDateTime.of(2026, 12, 3, 10, 0);
System.out.println(ChronoUnit.HOURS.between(time, time.plusMinutes(90)));
System.out.println(ChronoUnit.MINUTES.between(time, time.plusMinutes(90)));
System.out.println(ChronoUnit.SECONDS.between(time, time.plusMinutes(90)));
```

输出：

```text
7
-7
1
0
25
1
90
5400
```

1 月 31 日到 2 月 28 日未满一个完整月，因此 MONTHS 为 0。LocalDate 不含时间，不能计算 HOURS；会抛 UnsupportedTemporalTypeException。日期单位与固定秒数不同，跨夏令时的“一天”未必是 24 小时；测实际时长用 Instant 配合 Duration。

## 11. IO 介绍和分类

IO 是 Input / Output，以**当前程序**为参照：读文件到程序是输入，把程序数据写到文件是输出。流通常只能顺序处理，使用后要关闭。

| 维度 | 分类 | 基类 / 示例 | 典型用途 |
| --- | --- | --- | --- |
| 数据单位 | 字节流 | InputStream / OutputStream | 图片、音频、PDF、任意文件复制 |
| 数据单位 | 字符流 | Reader / Writer | 按编码读写文本 |
| 方向 | 输入流 | FileInputStream / FileReader | 从文件读 |
| 方向 | 输出流 | FileOutputStream / FileWriter | 向文件写 |
| 功能 | 缓冲流 | BufferedInputStream / BufferedReader 等 | 包装流，减少底层读写调用 |
| 功能 | 转换流 | InputStreamReader / OutputStreamWriter | 按 Charset 在字节与字符间转换 |

记忆路线：`文件 → 输入流 → 程序 → 输出流 → 文件`。字节流也能处理文本，但必须正确编码 / 解码；字符流不适合复制图片。

通用规则：

- `read()` 返回 int，读到末尾为 `-1`；字节流单次读到的字节值为 0~255。
- `read(buffer)` 返回**本次实际读到的数量**，不保证填满 buffer。
- 字节流用 `byte[]`，字符流用 `char[]`；不要把两个数量混淆。
- `try (资源声明)` 自动 close，即使中途抛异常也会尝试关闭。
- `flush()` 把缓冲内容推向底层，通常不关闭流，也不等同于数据已经物理落盘；`close()` 释放资源。
- 相对文件路径相对于程序工作目录；输出流不会自动创建缺失的父目录。

## 12. FileOutputStream：字节输出流

包：`java.io`。常用 `write(int)`、`write(byte[])`、`write(byte[], off, len)`；构造器的 append=true 表示追加，默认覆盖已有文件。

```java
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;

Path path = Files.createTempFile("api-bytes-out-", ".txt");
try {
    try (FileOutputStream out = new FileOutputStream(path.toFile())) {
        out.write(65); // 低 8 位写成一个字节，对应 ASCII A
        out.write("BC".getBytes(StandardCharsets.UTF_8));
        byte[] data = {88, 68, 69, 89}; // X D E Y
        out.write(data, 1, 2); // 从索引 1 开始写 2 个字节：DE
    }
    try (FileOutputStream out = new FileOutputStream(path.toFile(), true)) {
        out.write('!');
    }
    System.out.println(Files.readString(path, StandardCharsets.UTF_8));
    System.out.println(Files.size(path));
} finally {
    Files.deleteIfExists(path);
}
```

输出（文件内容为 `ABCDE!`，共 6 字节）：

```text
ABCDE!
6
```

`write(int)` 不是“把整数转成十进制文本”，更不能直接写一个汉字来输出 UTF-8；应先 `text.getBytes(UTF_8)`。覆盖模式会在成功打开文件时截断原内容，不是等到 write 才清空。

## 13. FileInputStream：字节输入流

包：`java.io`。单字节 read 适合理解原理；实际复制常用缓冲数组，写出时必须带实际长度。

```java
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;

Path source = Files.createTempFile("api-source-", ".txt");
Path target = Files.createTempFile("api-target-", ".txt");
try {
    Files.writeString(source, "ABCDE", StandardCharsets.UTF_8);
    try (FileInputStream in = new FileInputStream(source.toFile())) {
        System.out.println(in.read()); // A 的字节值
    }
    try (FileInputStream in = new FileInputStream(source.toFile());
         FileOutputStream out = new FileOutputStream(target.toFile())) {
        byte[] buffer = new byte[2];
        int length;
        int total = 0;
        while ((length = in.read(buffer)) != -1) {
            out.write(buffer, 0, length);
            total += length;
        }
        System.out.println(total);
        System.out.println(in.read());
    }
    System.out.println(Files.readString(target, StandardCharsets.UTF_8));
} finally {
    Files.deleteIfExists(source);
    Files.deleteIfExists(target);
}
```

输出（复制后目标文件内容为 `ABCDE`）：

```text
65
5
-1
ABCDE
```

最后一次不足 buffer 长度时，写整个 buffer 会写出旧数据。不要用 available() 判断总长度或是否结束。复制文件直接传字节即可；读取中文文本时，逐块 `new String(buffer, 0, length, UTF_8)` 可能切断多字节字符，应使用 Reader 持续解码。

## 14. FileReader：字符输入流

包：`java.io`。读取的是解码后的字符，适合文本；下例显式 UTF-8，要求 Java 11+。

```java
import java.io.FileReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;

Path path = Files.createTempFile("api-reader-", ".txt");
try {
    Files.writeString(path, "你好Java", StandardCharsets.UTF_8);
    try (FileReader reader = new FileReader(path.toFile(), StandardCharsets.UTF_8)) {
        char[] buffer = new char[3];
        StringBuilder result = new StringBuilder();
        int length;
        while ((length = reader.read(buffer)) != -1) {
            result.append(buffer, 0, length);
        }
        System.out.println(result);
        System.out.println(result.length());
        System.out.println(reader.read());
    }
} finally {
    Files.deleteIfExists(path);
}
```

输出：

```text
你好Java
6
-1
```

这里长度 6 是 UTF-16 单元数，不是 UTF-8 字节数（此文本是 10 字节）。部分 emoji 占两个 char。Java 8 若要指定编码，使用 `new InputStreamReader(new FileInputStream(file), StandardCharsets.UTF_8)`；无 Charset 的 FileReader 使用默认编码，不应假定所有运行环境相同。

## 15. FileWriter：字符输出流

包：`java.io`。常用 write、append、flush、close。指定 Charset 的构造方法要求 Java 11+。

```java
import java.io.FileWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;

Path path = Files.createTempFile("api-writer-", ".txt");
try {
    try (FileWriter writer = new FileWriter(path.toFile(), StandardCharsets.UTF_8)) {
        writer.write("你好");
        writer.write(new char[]{'J', 'a', 'v', 'a'});
        writer.append('!');
        writer.flush(); // 此处显式演示；close 也会处理缓冲内容
    }
    try (FileWriter writer = new FileWriter(path.toFile(), StandardCharsets.UTF_8, true)) {
        writer.write("\n第二行");
    }
    System.out.print(Files.readString(path, StandardCharsets.UTF_8));
} finally {
    Files.deleteIfExists(path);
}
```

输出，也是文件内容：

```text
你好Java!
第二行
```

`append()` 是向当前 writer 写入的便捷方法，是否保留文件原内容取决于构造时的追加标志。`write(String, off, len)` 最后参数是长度，不是结束索引。Java 8 指定编码可用 OutputStreamWriter 包装 FileOutputStream。参考：[FileWriter 官方 API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/FileWriter.html)。

## 16. Properties 集合：读取和保存配置

包：`java.util.Properties`。继承 Hashtable，但配置场景应使用 String 键和值，通过 setProperty/getProperty 操作。

| API | 作用 |
| --- | --- |
| `setProperty(key, value)` | 设置字符串属性 |
| `getProperty(key, defaultValue)` | 取值，缺失时使用默认值 |
| `stringPropertyNames()` | 取得字符串属性名集合，不保证遍历顺序 |
| `load(Reader)` | 按 Reader 的编码读取配置 |
| `store(Writer, comments)` | 写出属性，包含注释 / 时间信息，不保证键顺序 |

```java
import java.util.Properties;
import java.util.TreeSet;
import java.io.FileReader;
import java.io.FileWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;

Properties properties = new Properties();
properties.setProperty("app.name", "学习笔记");
properties.setProperty("server.port", "8080");
System.out.println(properties.getProperty("app.name"));
System.out.println(properties.getProperty("missing", "default"));
System.out.println(Integer.parseInt(properties.getProperty("server.port")));
System.out.println(new TreeSet<>(properties.stringPropertyNames()));
Path path = Files.createTempFile("api-properties-", ".properties");
try {
    try (FileWriter writer = new FileWriter(path.toFile(), StandardCharsets.UTF_8)) {
        properties.store(writer, "demo config");
    }
    Properties loaded = new Properties();
    try (FileReader reader = new FileReader(path.toFile(), StandardCharsets.UTF_8)) {
        loaded.load(reader);
    }
    System.out.println(loaded.getProperty("app.name"));
    System.out.println(loaded.getProperty("server.port"));
} finally {
    Files.deleteIfExists(path);
}
```

控制台输出：

```text
学习笔记
default
8080
[app.name, server.port]
学习笔记
8080
```

文件中包含 `app.name=学习笔记`、`server.port=8080`，另有注释与运行时间，行顺序不固定。`load(InputStream)` 按 ISO-8859-1 解释字节，中文需 Unicode 转义；UTF-8 文件建议用显式 UTF-8 的 Reader。load/store 不会替你关闭传入的流。load 不会自动清空已有属性，相同键会覆盖；properties 也不是 YAML 解析器。

## 17. Hutool 工具：别人已经封装好的常用操作

Hutool 是第三方库，不属于 JDK；先有依赖才能 import。下面固定用 **5.8.40** 演示（用于复现实例，不表示最新版），包名以 `cn.hutool` 开头。已有项目优先沿用项目统一版本，不需要为了示例随意升级。

Maven 依赖（放入 dependencies）：

```xml
<dependency>
    <groupId>cn.hutool</groupId>
    <artifactId>hutool-all</artifactId>
    <version>5.8.40</version>
</dependency>
```

### 17.1 StrUtil、Convert、CollUtil、NumberUtil

```java
import cn.hutool.core.util.StrUtil;
import cn.hutool.core.convert.Convert;
import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.util.NumberUtil;
import java.util.Arrays;
import java.math.BigDecimal;

System.out.println(StrUtil.isBlank(null));
System.out.println(StrUtil.isBlank(" \t"));
System.out.println(StrUtil.isEmpty(" "));
System.out.println(StrUtil.format("用户：{}，数量：{}", "Tom", 3));
System.out.println(StrUtil.toUnderlineCase("userName"));
System.out.println(StrUtil.toCamelCase("user_name"));
System.out.println(Convert.toInt("123"));
System.out.println(Convert.toInt("abc", 0));
System.out.println(CollUtil.join(Arrays.asList("Java", "Spring"), ","));
System.out.println(NumberUtil.add(new BigDecimal("0.1"), new BigDecimal("0.2")));
System.out.println(NumberUtil.round(new BigDecimal("3.145"), 2));
```

输出：

```text
true
true
false
用户：Tom，数量：3
user_name
userName
123
0
Java,Spring
0.3
3.15
```

isBlank 判断空白，isEmpty 判断 null 或长度为零。Convert 的默认值可以简化容错，也可能掩盖错误输入；必填业务参数应显式校验。NumberUtil 不能替你决定业务舍入规则，精确金额仍优先传 BigDecimal。参考：[StrUtil](https://plus.hutool.cn/apidocs/cn/hutool/core/util/StrUtil.html)、[NumberUtil](https://plus.hutool.cn/apidocs/cn/hutool/core/util/NumberUtil.html)。

### 17.2 DateUtil、JSONUtil

```java
import cn.hutool.core.date.DateUtil;
import cn.hutool.core.date.DateTime;
import cn.hutool.json.JSONUtil;
import cn.hutool.json.JSONObject;
import java.util.TimeZone;
import java.util.LinkedHashMap;
import java.util.Map;

// 显式指定时区，避免依赖机器默认配置
DateTime date = new DateTime(0L, TimeZone.getTimeZone("Asia/Shanghai"));
System.out.println(DateUtil.format(date, "yyyy-MM-dd HH:mm:ss"));
System.out.println(DateUtil.format(DateUtil.offsetDay(date, 1), "yyyy-MM-dd HH:mm:ss"));
Map<String, Object> data = new LinkedHashMap<>();
data.put("name", "Tom");
String json = JSONUtil.toJsonStr(data);
System.out.println(json);
JSONObject object = JSONUtil.parseObj("{\"name\":\"Tom\",\"age\":18}");
System.out.println(object.getStr("name"));
System.out.println(object.getInt("age"));
```

输出：

```text
1970-01-01 08:00:00
1970-01-02 08:00:00
{"name":"Tom"}
Tom
18
```

DateUtil 的一些方法使用默认时区，跨环境时要明确时区。Hutool DateTime 继承 Date，和不可变的 java.time 类型不同。项目已有 Jackson 时优先保持 JSON 配置一致，避免不同库的日期、空值规则混用。参考：[DateUtil](https://plus.hutool.cn/apidocs/cn/hutool/core/date/DateUtil.html)。

### 17.3 FileUtil：封装文件读写

```java
import cn.hutool.core.io.FileUtil;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;

Path path = Files.createTempFile("api-hutool-", ".txt");
File file = path.toFile();
try {
    FileUtil.writeUtf8String("你好", file); // 覆盖写
    FileUtil.appendUtf8String("Java", file); // 追加写
    System.out.println(FileUtil.readUtf8String(file));
    System.out.println(FileUtil.extName("report.xlsx"));
    System.out.println(FileUtil.mainName("report.xlsx"));
} finally {
    Files.deleteIfExists(path);
}
```

输出（文件内容为 `你好Java`）：

```text
你好Java
xlsx
report
```

便利方法不代表没有成本：readUtf8String 会将整个文件读进内存，大文件应使用流。文件名后缀不等于真实文件类型；用户上传的路径和文件名不能直接作为服务器写入路径。

继续学习：[Java 线程与异常：概念、代码与输出](./线程与异常.md)。

## 18. 复习口诀

- 数字：Math 算，包装类转，BigDecimal 管精度；equals 与 compareTo 别混淆。
- 数组：Arrays 排、查、拷、打印；二分前先排序。
- 时间：Date 看懂旧代码；新代码用 java.time；parse 读文本，format 写文本，ChronoUnit 算完整单位差。
- IO：输入读、输出写；字节处理任意文件，字符处理文本；读到 -1 结束，只写实际长度，使用后关闭。
- 文件：默认覆盖，true 追加；字符流显式编码；Properties 存字符串配置。
- 工具库：Hutool 简化调用，但导包、版本、空值行为和底层类型仍要理解。
