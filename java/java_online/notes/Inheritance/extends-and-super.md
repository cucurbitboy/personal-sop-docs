---
firstRecorded: 2026-11-23
---

# 继承（extends）与 super 关键字

## 1. 这个知识点是什么

- **继承**：一个类（子类）直接获得另一个类（父类）的非私有属性和方法，实现代码复用和"is-a"语义。语法：`class Cat extends Animal`。
- **super**：在子类内部指向"父类的那一份"，常见三种用法：
  - `super.属性` —— 访问父类属性（尤其是和子类同名时）。
  - `super.方法()` —— 调用父类被重写前的方法实现。
  - `super(参数)` —— 在子类构造方法第一行调用父类构造方法。
- Java 是**单继承**（一个类只能 `extends` 一个直接父类），但可以多层继承；多继承靠接口。

## 2. Demo 想表达什么

`继承/AnimalProj/src/com/imooc/animal/`：

- `Animal` 作为父类，包含 `name / month / species` 属性、`eat()` / `jump()` 方法和构造方法。
- `Cat extends Animal`、`Dog extends Animal` 是两个子类。
- `Test.java` 实例化 `Dog`，调用从 `Animal` 继承来的 `setName / setMonth / eat`。
- `Dog.sleep()` 里用到了 `super.eat()` 和 `super.species = "犬科"`，演示 `super` 的引用语义。
- `Cat` 的带参构造用 `super(name, month)` 调用了父类构造，避免子类重复赋值。

## 3. 核心代码解析

### 3.1 父类 Animal（节选）

```java
public class Animal {
    private String name = "妮妮";
    protected int month;
    String species = "动物";

    public Animal() {
        month = 2;
        System.out.println("我是父类的无参构造方法");
    }

    public Animal(String name, int month) {
        this.name = name;
        this.month = month;
        System.out.println("我是父类的带参构造方法");
    }

    public void eat() {
        System.out.println(this.getName() + "在吃东西");
    }
}
```

### 3.2 子类 Cat、Dog（节选）

```java
public class Cat extends Animal {
    private double weight;

    public Cat() {
        System.out.println("我是子类的无参构造方法");
    }

    public Cat(String name, int month) {
        super(name, month);   // 显式调用父类带参构造，必须在第一行
        System.out.println("我是子类的带参构造方法");
    }

    public void run() {
        // getName() / getSpecies() 都是从 Animal 继承来的
        System.out.println(this.getName() + "是一只" + this.getSpecies() + ",它在快乐的奔跑");
    }
}

public class Dog extends Animal {
    public void sleep() {
        super.eat();                 // 调用父类版本的 eat()
        super.species = "犬科";       // 直接改父类可见的属性
        System.out.println(this.getName() + "现在" + this.getMonth() + "个月大，它在睡觉~~");
    }
}
```

### 3.3 代码说明

- `Dog two = new Dog(); two.setName("妞妞");`：`setName` 是从 `Animal` 继承来的，`Dog` 没有再写一遍，这就是继承带来的复用。
- `Cat(String name, int month)` 里 `super(name, month)` 必须放**第一行**；如果不写，编译器会偷偷插一个 `super();`。这也是为什么父类往往需要保留无参构造——否则子类就得显式写 `super(xx)`。
- `super.species = "犬科";` 之所以能写，是因为 `species` 的访问修饰符是默认（包内可见），`Dog` 和 `Animal` 在同一个包里。如果是 `private`，无论子类还是父类的子类都访问不了。
- `Dog.sleep()` 里 `super.eat()` 让"即使 `Dog` 后面重写了 `eat()`，`sleep` 依旧能拿到父类的那一版"——这在某些**扩展性场景**下特别重要。

## 4. 相关 API / 语法 / 常用写法

- `extends`：只能跟一个类名；继承链：`Object → Animal → Cat`。
- `super()`：空括号等价于调父类无参构造。若父类没有无参构造，子类必须显式 `super(参数)`，否则编译错。
- `super` 不能像 `this` 那样单独作为引用传出去（没有 `return super` 这种写法）。
- `Object` 是所有类的"祖先"，不写 `extends` 时默认就是 `extends Object`。
- `final class` 禁止被继承；`final 方法` 禁止被重写（见 `final-keyword.md`）。

## 5. 生产场景怎么用

- **模板代码抽取**：`BaseEntity` 定义 `id / createTime / updateTime / deleted`，各业务表实体 `extends BaseEntity` 即可。
- **Controller/Service 层抽象基类**：`BaseController<T>` 封装分页、统一返回体。
- **Spring 的 `JpaRepository`**：通过继承获得 `save / findById / delete` 等方法，业务类只关心自己特殊的查询。
- **异常体系**：`BusinessException extends RuntimeException`，自家业务异常统一父类，便于全局捕获。
- **扩展点**：`HttpServlet` 提供 `doGet / doPost` 默认实现，业务 `Servlet extends HttpServlet` 并按需重写。
- **测试基类**：`AbstractIntegrationTest` 处理 SpringBootTest 注解和清库逻辑，所有测试类统一继承。

## 6. 容易踩的坑

- **"继承滥用"**：有了点共性就往上抽基类，最后形成七层继承的"金字塔"，改一个方法全线波动。更推荐**组合优于继承**，只有真正"is-a"才用继承。
- **父类无参构造丢失**：显式写了带参构造又没保留 `public X() {}`，子类会编译报错。
- **私有成员继承了但用不到**：`private` 属性虽然在子类对象里也有一份，但子类代码里**不能直接访问**，只能通过父类暴露的 `get/set`。
- **`super()` 和 `this()` 互斥**：构造方法里只能写一个，且必须在第一行。
- **构造方法不被继承**：子类不会自动"继承"父类的构造方法，需要自己写一组构造并在里面 `super(...)` 转发。
- **protected 不等于 public**：`protected` 只对"子类"和"同包"开放，陌生包的**非子类**一样访问不到。

## 7. 这个 Demo 可以怎么补强

- 去掉 `Animal` 的无参构造，看子类 `new Cat()` 时编译器会如何报错，加深对 `super()` 默认调用的理解。
- 给 `Animal` 加一个 `protected void beforeEat()` 模板方法，在 `eat()` 里调用，展示"模板方法设计模式"雏形。
- 增加一个 `Puppy extends Dog`，画出三层继承链，观察构造调用顺序是 `Object → Animal → Dog → Puppy`。
- 结合组合对比：写一个 `DogTrainer` 类持有 `Dog` 字段，演示"组合"如何实现类似复用。

## 8. 一句话总结

继承是"顺着父类再长一点"，`super` 是"我要找爸爸"；用继承复用，用 `super` 调父类构造或被覆盖的方法，能不继承优先组合。
