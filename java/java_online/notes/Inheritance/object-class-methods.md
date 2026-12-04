---
firstRecorded: 2026-11-23
---

# Object 类的 equals 与 toString 重写

## 1. 这个知识点是什么

- `Object` 是 Java 所有类的**终极父类**，不写 `extends` 时默认继承它。
- `equals(Object obj)`：默认比较两个引用是否指向**同一个对象**（等价于 `==`）。子类可以重写它来比较"内容是否相等"。
- `toString()`：默认返回 `类名@十六进制哈希码`。子类重写后可以返回有意义的字符串表示。
- 重写 `equals` 时**必须同时重写 `hashCode`**，否则在 `HashMap`/`HashSet` 中行为异常。

## 2. Demo 想表达什么

`继承/AnimalProj/src/com/imooc/test/TestThree.java` 专门演示了：

- 默认 `equals` 比较引用地址 → 两个内容相同的对象返回 `false`。
- `Animal` 重写 `equals` 后按 `name + month` 比较 → 内容相同返回 `true`。
- `String` 已经重写了 `equals`，所以 `new String("hello").equals(new String("hello"))` 为 `true`。
- `toString` 默认输出 `Animal@1a2b3c`，重写后可以输出有意义的信息。

## 3. 核心代码解析

### 3.1 关键代码

```java
// Animal 重写 equals
public boolean equals(Object obj) {
    Animal temp = (Animal) obj;
    if (this.getName().equals(temp.getName()) && this.getMonth() == temp.getMonth())
        return true;
    else
        return false;
}

// 测试
Animal one = new Animal("花花", 2);
Animal two = new Animal("花花", 2);
System.out.println(one.equals(two));   // true（重写后按内容比较）
System.out.println(one == two);        // false（引用地址不同）

String str1 = new String("hello");
String str2 = new String("hello");
System.out.println(str1.equals(str2)); // true（String 已重写 equals）
System.out.println(str1 == str2);      // false（不同对象）
```

### 3.2 代码说明

- `==` 永远比较引用地址（基本类型除外），`equals` 的行为取决于是否被重写。
- Demo 里的 `equals` 实现有缺陷：没有判空、没有类型检查。如果 `obj` 为 `null` 或不是 `Animal` 类型，会抛 `NullPointerException` 或 `ClassCastException`。
- `toString` 默认输出 `com.imooc.animal.Animal@hashcode`，重写后 `System.out.println(one)` 会自动调用 `one.toString()`。

## 4. 相关 API / 语法 / 常用写法

### 标准 equals 重写模板

```java
@Override
public boolean equals(Object o) {
    if (this == o) return true;                    // 同一对象
    if (o == null || getClass() != o.getClass()) return false;  // 空或类型不同
    Animal animal = (Animal) o;
    return month == animal.month && Objects.equals(name, animal.name);
}

@Override
public int hashCode() {
    return Objects.hash(name, month);
}
```

### 标准 toString 重写

```java
@Override
public String toString() {
    return "Animal{name='" + name + "', month=" + month + ", species='" + species + "'}";
}
```

### Lombok 一键生成

```java
@Data                    // 自动生成 equals + hashCode + toString + getter/setter
@EqualsAndHashCode       // 单独生成 equals + hashCode
@ToString                // 单独生成 toString
```

## 5. 生产场景怎么用

- **实体去重**：`Set<User>` / `Map<User, X>` 依赖 `equals + hashCode` 判断"是否同一个用户"。
- **DTO 比较**：接口返回的对象需要和预期值比较时，`assertEquals(expected, actual)` 底层调用 `equals`。
- **日志打印**：`log.info("当前用户: {}", user)` 会调用 `user.toString()`，不重写就是一串地址。
- **缓存 Key**：Redis / Guava Cache 用对象做 key 时，必须正确实现 `equals + hashCode`。
- **Stream 去重**：`list.stream().distinct()` 依赖 `equals` 判断重复。

## 6. 容易踩的坑

- **重写 `equals` 不重写 `hashCode`**：放进 `HashMap` 后 `get` 不到，因为 hash 桶定位错误。
- **`equals` 里直接强转不判空**（如 Demo）：传入 `null` 直接 NPE。
- **用 `instanceof` 还是 `getClass()`**：`instanceof` 允许子类相等，`getClass()` 要求严格同类。Effective Java 推荐 `getClass()` 除非有特殊设计。
- **可变字段参与 `equals/hashCode`**：对象放入 `HashSet` 后修改了参与计算的字段，会导致"找不到自己"。
- **`toString` 里包含敏感信息**：密码、token 等字段不应出现在 `toString` 输出中。

## 7. 这个 Demo 可以怎么补强

- 修复 `equals`：加 `null` 判断和 `getClass()` 类型检查。
- 补 `hashCode` 重写，演示放入 `HashSet` 的去重效果。
- 加 `toString` 重写，对比重写前后 `System.out.println(one)` 的输出。
- 用 `Objects.equals()` 和 `Objects.hash()` 展示现代写法。
- 演示 Lombok `@Data` 一键生成三件套。

## 8. 一句话总结

`equals` 决定"两个对象算不算相等"，`toString` 决定"打印对象时看到什么"；重写 `equals` 必须同时重写 `hashCode`，否则集合类会出 bug。
