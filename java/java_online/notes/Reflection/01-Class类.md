---
firstRecorded: 2026-11-23
---

# Class 类详解

## 概述

`Class` 类是 Java 反射机制的核心，它代表正在运行的 Java 应用程序中的类和接口。每个类在 JVM 中都有唯一的 `Class` 对象。

## Class 类的作用

1. 获取类的完整结构信息（类名、包名、修饰符等）
2. 创建类的实例
3. 获取类的构造方法、方法、字段
4. 判断类的类型和关系

## 获取 Class 对象的三种方式

### 1. Class.forName() 方法（最常用）

```java
// 通过类的全限定名获取 Class 对象
Class<?> employeeClass = Class.forName("com.imooc.reflect.entity.Employee");
System.out.println("Employee已被加载到JVM");
```

**特点**:
- 会触发类的静态初始化块
- 需要提供类的全限定名（包名.类名）
- 可能抛出 `ClassNotFoundException`
- 最灵活，支持动态加载

**示例代码**（基于 demo）:
```java
public class ClassSample {
    public static void main(String[] args) {
        try {
            // Class.forName()方法将指定的类加载到jvm,并返回对应Class对象
            Class employeeClass = Class.forName("com.imooc.reflect.entity.Employee");
            System.out.println("Employee已被加载到jvm");
            
            // newInstance通过默认构造方法创建新的对象
            Employee emp = (Employee)employeeClass.newInstance();
            System.out.println(emp);
        } catch (ClassNotFoundException e) {
            // 类名与类路径书写错误时抛出"类无法找到"异常
            e.printStackTrace();
        } catch (IllegalAccessException e) {
            // 非法访问异常,当在作用域外访问对象方法或成员变量时抛出
            e.printStackTrace();
        } catch (InstantiationException e) {
            // 对象无法被实例化,抛出"实例化异常"
            e.printStackTrace();
        }
    }
}
```

### 2. 类名.class 方式

```java
// 通过类字面量获取 Class 对象
Class<?> clazz = String.class;
Class<?> intClass = int.class;
Class<?> voidClass = void.class;
```

**特点**:
- 编译时就确定类型
- 不会触发类的初始化
- 类型安全
- 适用于基本类型

### 3. 对象.getClass() 方法

```java
// 通过对象实例获取 Class 对象
String str = "Hello";
Class<?> clazz = str.getClass();

Employee emp = new Employee();
Class<?> empClass = emp.getClass();
```

**特点**:
- 需要先有对象实例
- 获取的是对象的实际类型（考虑多态）
- 不能用于基本类型

## Class 类的常用方法

### 1. 创建实例

```java
// 使用无参构造方法创建实例（已过时，不推荐）
Object obj = clazz.newInstance();

// 推荐方式：先获取构造器，再创建实例
Constructor<?> constructor = clazz.getConstructor();
Object obj = constructor.newInstance();
```

### 2. 获取类信息

```java
// 获取类名
String name = clazz.getName();              // 全限定名: com.example.User
String simpleName = clazz.getSimpleName();  // 简单名: User

// 获取包名
Package pkg = clazz.getPackage();
String packageName = pkg.getName();

// 获取修饰符
int modifiers = clazz.getModifiers();
boolean isPublic = Modifier.isPublic(modifiers);
boolean isAbstract = Modifier.isAbstract(modifiers);

// 获取父类
Class<?> superClass = clazz.getSuperclass();

// 获取实现的接口
Class<?>[] interfaces = clazz.getInterfaces();
```

### 3. 获取构造方法

```java
// 获取所有public构造方法
Constructor<?>[] constructors = clazz.getConstructors();

// 获取指定参数的public构造方法
Constructor<?> constructor = clazz.getConstructor(String.class, int.class);

// 获取所有构造方法（包括private）
Constructor<?>[] allConstructors = clazz.getDeclaredConstructors();

// 获取指定参数的构造方法（包括private）
Constructor<?> privateConstructor = clazz.getDeclaredConstructor(String.class);
```

### 4. 获取方法

```java
// 获取所有public方法（包括继承的）
Method[] methods = clazz.getMethods();

// 获取指定的public方法
Method method = clazz.getMethod("setName", String.class);

// 获取当前类声明的所有方法（不包括继承的）
Method[] declaredMethods = clazz.getDeclaredMethods();

// 获取指定的声明方法（包括private）
Method privateMethod = clazz.getDeclaredMethod("privateMethod");
```

### 5. 获取字段

```java
// 获取所有public字段（包括继承的）
Field[] fields = clazz.getFields();

// 获取指定的public字段
Field field = clazz.getField("name");

// 获取当前类声明的所有字段（不包括继承的）
Field[] declaredFields = clazz.getDeclaredFields();

// 获取指定的声明字段（包括private）
Field privateField = clazz.getDeclaredField("privateField");
```

## getXxx() vs getDeclaredXxx()

| 方法 | getXxx() | getDeclaredXxx() |
|------|----------|------------------|
| 访问范围 | 只能获取public成员 | 可以获取所有成员（包括private） |
| 继承 | 包括继承的成员 | 只包括当前类声明的成员 |
| 使用场景 | 访问公开API | 访问类的完整结构 |

```java
// 示例：获取所有字段（包括private）
Field[] fields = employeeClass.getDeclaredFields();
for(Field field : fields) {
    System.out.println(field.getName());
    
    if(field.getModifiers() == Modifier.PUBLIC) {
        // public字段可以直接访问
        Object val = field.get(employee);
        System.out.println(field.getName() + ":" + val);
    } else if(field.getModifiers() == Modifier.PRIVATE) {
        // private字段需要通过getter方法访问
        String methodName = "get" + field.getName().substring(0,1).toUpperCase()
                            + field.getName().substring(1);
        Method getMethod = employeeClass.getMethod(methodName);
        Object ret = getMethod.invoke(employee);
        System.out.println(field.getName() + ":" + ret);
    }
}
```

## 类型判断和转换

```java
// 判断是否是某个类的实例
boolean isInstance = clazz.isInstance(obj);

// 判断是否是某个类的子类
boolean isAssignable = clazz.isAssignableFrom(SubClass.class);

// 判断是否是接口
boolean isInterface = clazz.isInterface();

// 判断是否是数组
boolean isArray = clazz.isArray();

// 判断是否是枚举
boolean isEnum = clazz.isEnum();

// 判断是否是注解
boolean isAnnotation = clazz.isAnnotation();

// 类型转换
Class<? extends Employee> empClass = clazz.asSubclass(Employee.class);
```

## 实际应用示例

### 示例1: 动态创建对象（基于 demo）

```java
/**
 * 传统方式 vs 反射方式
 */
public class ReflectSample {
    // 传统方式：需要if-else判断
    public static void case1() {
        Scanner scanner = new Scanner(System.in);
        System.out.print("请输入计算类名:");
        String op = scanner.next();
        
        MathOperation mathOperation = null;
        if(op.equals("Addition")) {
            mathOperation = new Addition();
        } else if(op.equals("Subtraction")) {
            mathOperation = new Subtraction();
        } else if(op.equals("Multiplication")) {
            mathOperation = new Multiplication();
        } else {
            System.out.println("无效的计算类");
            return;
        }
        float result = mathOperation.operate(a, b);
        System.out.println(result);
    }
    
    // 反射方式：更加灵活
    public static void case2() {
        Scanner scanner = new Scanner(System.in);
        System.out.print("请输入计算类名:");
        String op = scanner.next();
        
        MathOperation mathOperation = null;
        try {
            // 动态加载类并创建实例
            mathOperation = (MathOperation) Class.forName("com.imooc.reflect." + op).newInstance();
        } catch(Exception e) {
            System.out.println("无效的计算类");
            return;
        }
        float result = mathOperation.operate(a, b);
        System.out.println(result);
    }
}
```

### 示例2: 获取类的完整信息

```java
public class ClassInfoDemo {
    public static void printClassInfo(Class<?> clazz) {
        System.out.println("=== 类信息 ===");
        System.out.println("类名: " + clazz.getName());
        System.out.println("简单名: " + clazz.getSimpleName());
        System.out.println("包名: " + clazz.getPackage().getName());
        
        System.out.println("\n=== 修饰符 ===");
        int modifiers = clazz.getModifiers();
        System.out.println("是否public: " + Modifier.isPublic(modifiers));
        System.out.println("是否abstract: " + Modifier.isAbstract(modifiers));
        System.out.println("是否final: " + Modifier.isFinal(modifiers));
        
        System.out.println("\n=== 继承关系 ===");
        Class<?> superClass = clazz.getSuperclass();
        if (superClass != null) {
            System.out.println("父类: " + superClass.getName());
        }
        
        Class<?>[] interfaces = clazz.getInterfaces();
        System.out.println("实现的接口:");
        for (Class<?> iface : interfaces) {
            System.out.println("  - " + iface.getName());
        }
        
        System.out.println("\n=== 构造方法 ===");
        Constructor<?>[] constructors = clazz.getConstructors();
        for (Constructor<?> constructor : constructors) {
            System.out.println(constructor);
        }
        
        System.out.println("\n=== 方法 ===");
        Method[] methods = clazz.getDeclaredMethods();
        for (Method method : methods) {
            System.out.println(method.getName());
        }
        
        System.out.println("\n=== 字段 ===");
        Field[] fields = clazz.getDeclaredFields();
        for (Field field : fields) {
            System.out.println(field.getName() + " : " + field.getType().getName());
        }
    }
}
```

## 常见异常

### 1. ClassNotFoundException

```java
// 类名错误或类不存在
try {
    Class.forName("com.example.NonExistClass");
} catch (ClassNotFoundException e) {
    System.out.println("类未找到: " + e.getMessage());
}
```

### 2. IllegalAccessException

```java
// 访问权限不足
try {
    Class<?> clazz = PrivateClass.class;
    Object obj = clazz.newInstance(); // 如果构造方法是private会抛出异常
} catch (IllegalAccessException e) {
    System.out.println("非法访问: " + e.getMessage());
}
```

### 3. InstantiationException

```java
// 无法实例化（抽象类、接口等）
try {
    Class<?> clazz = AbstractClass.class;
    Object obj = clazz.newInstance();
} catch (InstantiationException e) {
    System.out.println("无法实例化: " + e.getMessage());
}
```

## 性能优化

### 1. 缓存 Class 对象

```java
public class ClassCache {
    private static final Map<String, Class<?>> cache = new ConcurrentHashMap<>();
    
    public static Class<?> getClass(String className) throws ClassNotFoundException {
        return cache.computeIfAbsent(className, key -> {
            try {
                return Class.forName(key);
            } catch (ClassNotFoundException e) {
                throw new RuntimeException(e);
            }
        });
    }
}
```

### 2. 避免频繁调用 Class.forName()

```java
// 不推荐：每次都调用
for (int i = 0; i < 1000; i++) {
    Class<?> clazz = Class.forName("com.example.User");
}

// 推荐：缓存结果
Class<?> clazz = Class.forName("com.example.User");
for (int i = 0; i < 1000; i++) {
    // 使用缓存的 clazz
}
```

## 最佳实践

1. **优先使用类字面量**: 如果在编译时知道类型，使用 `User.class` 而不是 `Class.forName("User")`
2. **缓存 Class 对象**: 避免重复调用 `Class.forName()`
3. **妥善处理异常**: 反射操作可能抛出多种异常，需要妥善处理
4. **注意类加载时机**: `Class.forName()` 会触发类的静态初始化
5. **使用泛型**: 使用 `Class<T>` 而不是原始的 `Class` 类型

## 总结

`Class` 类是 Java 反射机制的入口，通过它可以获取类的完整信息并进行动态操作。理解 `Class` 类的使用是掌握反射机制的第一步。

**记忆口诀**: Class是反射入口，三种方式获取它。
