---
firstRecorded: 2026-11-23
---

# 封装：private + getter/setter

## 1. 这个知识点是什么

- **封装**是面向对象三大特性之一：把对象的内部状态藏起来，只通过受控的入口暴露给外部。
- 最常见的落地方式：**属性用 `private`**，对外提供 `getXxx()` / `setXxx()` 方法；`set` 里做合法性校验，`get` 里做格式化或只读保护。
- 封装的价值：
  - 内部实现可以自由重构而不影响调用方。
  - 所有写入都经过同一入口，便于加校验、埋点、日志、事件通知。

## 2. Demo 想表达什么

`封装/src/com/imooc/animal/` 里的 `Cat` 把属性都改成了 `private`，并补齐了 `get/set`，在 `setMonth` 中校验了年龄非负，在 `getName` 中改了返回格式。`CatTest` 里尝试用 `one.setMonth(0)` 触发校验，展示"封装 = 受控访问"的思路。

## 3. 核心代码解析

### 3.1 关键代码

```java
public class Cat {
    private String name;
    private int month;
    private double weight;
    private String species;

    public void setName(String name) {
        this.name = name;
    }

    public String getName() {
        return "我是一只名叫：" + this.name + "的宠物猫";
    }

    public int getMonth() { return month; }

    public void setMonth(int month) {
        if (month <= 0)
            System.out.println("输入信息错误，宠物猫的年龄必须大于0");
        else
            this.month = month;
    }
}
```

### 3.2 代码说明

- 属性 `private` 后，类**外部**只能通过 `setXxx`/`getXxx` 操作它们，`one.name = "花花"` 会直接编译报错。
- `setMonth` 里加了 `if (month <= 0)` 校验，这就是封装相对于"直接暴露属性"最大的好处：**拦截非法输入**。
- `getName` 返回的不是裸字段，而是经过拼接的字符串——说明"访问器不是一定要原样返回，可以加工"。
- 注意 Demo 这里只是**打印**了错误，真实项目里更应该抛异常或回退默认值，见第 6 节。

## 4. 相关 API / 语法 / 常用写法

- JavaBean 规范：`private 字段` + 标准 `getXxx` / `setXxx` + 无参构造。Jackson、MyBatis、Spring 的参数绑定都依赖这套。
- Lombok：
  - `@Getter` / `@Setter` 自动生成访问器；
  - `@Data` 再加 `toString / equals / hashCode`；
  - `@Value` 生成不可变对象（字段 `final`，无 setter）。
- JDK 16+ 的 `record`：`public record UserDTO(String name, int age) {}` 天然不可变 + 访问器。
- 只读属性：只给 `getXxx`，不给 `setXxx`，构造方法一次性赋值。

## 5. 生产场景怎么用

- **DTO/VO/Entity**：所有与外部（前端、数据库、RPC）交互的数据对象都按 JavaBean 风格封装，才能被序列化工具识别。
- **配置类**：`@ConfigurationProperties` 绑定 `application.yml`，字段必须有 setter。
- **业务校验前置**：`set` 里直接抛 `IllegalArgumentException`、`BusinessException`，让非法状态根本进不了对象。
- **惰性加载 / 缓存**：`get` 里第一次访问时懒加载数据并缓存。
- **安全脱敏**：`getPhone()` 里返回 `138****1234`，避免敏感字段直接外泄。

## 6. 容易踩的坑

- `set` 里只 `println` 不抛异常（如本 demo），调用方很容易忽略错误，后续业务逻辑拿到脏数据。真实项目应改成：
  ```java
  if (month <= 0) throw new IllegalArgumentException("month must be > 0");
  ```
- 把集合字段直接 `return` 出去：`return this.list;` 会泄露内部引用，外部一 `add` 就改掉了原始集合。稳妥做法：`return Collections.unmodifiableList(list);` 或返回副本。
- 所有属性都无脑 `public set`——失去封装意义。像 `createTime`、`id`、状态机字段，往往不该对外可写。
- 认为"有了 setter 就叫封装"。**封装是"隐藏 + 校验 + 受控暴露"的整体设计**，setter 只是手段。

## 7. 这个 Demo 可以怎么补强

- 把校验失败从 `println` 改成抛 `IllegalArgumentException`，再在 `CatTest` 中 `try/catch` 感受差异。
- 加一个 `@ToString` 风格的方法方便整体打印。
- 用 `Objects.requireNonNullElse` 或三元判断为空时兜底。
- 演示 Lombok `@Data` 带来的代码量收敛，以及 `record` 不可变写法的对照。

## 8. 一句话总结

封装不是"写一堆 get/set"，而是用 `private` 把状态锁起来，再通过方法做**校验、加工、保护性复制**，让对象不会被外部破坏。
