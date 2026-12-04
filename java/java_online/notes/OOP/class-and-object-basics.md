---
firstRecorded: 2026-11-23
---

# 类的定义与对象实例化

## 1. 这个知识点是什么

- **类（class）** 是对同一类事物共同特征的抽象：属性（是什么）+ 方法（能做什么）。
- **对象（object）** 是按照类的模板创建出来的一份具体数据，拥有独立的属性值。
- 面向对象开发的第一步，就是把现实世界的"名词"抽象成类，再由类 `new` 出对象来工作。

## 2. Demo 想表达什么

Demo 位于 `面向对象/ObjectProj/src/com/imooc/animal/`，包含两个文件：
- `Cat.java`：定义宠物猫类（属性 + 方法 + 多个构造方法）。
- `CatTest.java`：创建 Cat 对象并调用成员。

教学目标：让初学者跑通"定义类 → new 对象 → 访问属性/方法"这一最基础的 OOP 闭环。

## 3. 核心代码解析

### 3.1 关键代码

```java
// Cat.java
public class Cat {
    String name;       // 昵称，String 默认 null
    int month;         // 年龄，int 默认 0
    double weight;     // 体重，double 默认 0.0
    String species;    // 品种

    public Cat() {
        System.out.println("我是无参构造方法");
    }

    public Cat(String name, int month, double weight, String species) {
        this();                 // 先调本类无参构造
        this.name = name;
        this.month = month;
        this.weight = weight;
        this.species = species;
    }

    public void run() {
        eat();
        System.out.println("小猫快跑");
    }

    public void eat() {
        System.out.println("小猫吃鱼");
    }
}
```

```java
// CatTest.java
Cat one = new Cat("花花", 2, 1000, "英国短毛猫");
System.out.println("昵称：" + one.name);
one.run();
```

### 3.2 代码说明

- 类体里声明的 `name / month / weight / species` 是**成员属性**，没有显式赋值时使用"类型默认值"（引用类型 `null`、数值类型 `0` / `0.0`、布尔 `false`）。
- 一个类可以有多个构造方法，上例的四参构造通过 `this()` 先委托给无参构造，再逐个赋值。
- `new Cat(...)` 做了三件事：在堆上分配内存 → 给属性赋默认值 → 执行匹配的构造方法。
- `one.name`、`one.run()` 是"对象.成员"的访问语法；`run()` 内部的 `eat()` 是隐式的 `this.eat()`。

## 4. 相关 API / 语法 / 常用写法

- 类声明：`[修饰符] class 类名 { ... }`，一个 `.java` 文件最多一个 public 类且必须同名。
- 成员属性：`[修饰符] 类型 变量名 [= 初值];`
- 成员方法：`[修饰符] 返回值 方法名(形参列表) { ... }`
- 对象创建：`类名 变量名 = new 类名(实参列表);`
- 成员访问：`对象.属性` / `对象.方法()`

## 5. 生产场景怎么用

- **POJO / DTO / VO**：绝大多数业务对象都是"属性 + getter/setter"的纯数据类，例如 `User`、`OrderDTO`、`UserQuery`。
- **实体类（Entity）**：MyBatis-Plus、JPA 里的 `@TableName`、`@Entity` 标注的类，映射一张数据库表。
- **领域模型**：DDD 中的聚合根、值对象本质也是类，只是职责更聚焦。
- **Spring Bean**：`@Service`、`@Component` 修饰的类，由容器 `new` 并管理其生命周期。

## 6. 容易踩的坑

- 把成员属性定义成 `public` 直接访问（本 demo 就是这样），**破坏封装**，后面"封装"章节会专门修正。
- 忘了"类只是模板，不占业务数据"：属性值保存在**每一个对象**里，不在类上；不同 `Cat` 对象的 `name` 互不影响。
- 方法名和类名大小写一致、但加了返回值时其实是一个"恰好叫 Cat 的普通方法"，不是构造方法。demo 里被注释掉的 `public void Cat()` 就是这个陷阱。
- 一个 `.java` 只能有一个 `public class`，文件名必须和这个类一致，否则编译报错。

## 7. 这个 Demo 可以怎么补强

- 把属性改为 `private` 并提供 `get/set`，向"封装"过渡。
- 加 `@Override public String toString()` 方便打印调试。
- 考虑 Lombok 的 `@Data` / `@Getter` / `@Setter` 在真实项目中的替代写法。
- 引入一个 `List<Cat>` 展示多对象同时存在时各自的状态独立性。

## 8. 一句话总结

类是模板，对象是按模板填数据后得到的实例；Demo 里的 `Cat` 就是一份最小可运行的"属性 + 构造 + 行为"示例。
