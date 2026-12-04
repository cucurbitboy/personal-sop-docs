---
firstRecorded: 2026-11-23
---

# Java 反射机制学习笔记

## 概述

反射（Reflection）是 Java 的一项强大特性，它允许程序在运行时检查和操作类、接口、字段和方法。通过反射，程序可以动态地创建对象、调用方法、访问字段，而无需在编译时知道具体的类型。

## 什么是反射

反射是指程序在运行时能够获取自身信息的能力。在 Java 中，反射机制允许程序通过 Reflection API 访问和操作类的内部结构。

### 反射的核心功能

1. **运行时获取类信息**: 获取类的名称、修饰符、父类、接口等
2. **动态创建对象**: 在运行时创建类的实例
3. **动态调用方法**: 在运行时调用对象的方法
4. **动态访问字段**: 在运行时读取和修改对象的字段值

## 反射的四个核心类

1. [Class 类](./01-Class类.md) - 类的元数据信息
2. Constructor 类（待补笔记） - 构造方法信息
3. Method 类（待补笔记） - 方法信息
4. Field 类（待补笔记） - 字段信息

## 反射的应用场景

- 反射在项目中的应用（待补笔记）
- 反射最佳实践（待补笔记）

## 学习路径

### 第一步：理解反射基础

- 什么是反射
- 为什么需要反射
- 反射 vs 传统方式

### 第二步：掌握四个核心类

- Class 类的使用
- Constructor 类的使用
- Method 类的使用
- Field 类的使用

### 第三步：实战应用

- 框架开发
- 配置文件驱动
- 插件系统
- ORM 框架

## 反射的优缺点

### 优点

1. **灵活性**: 可以在运行时动态操作类和对象
2. **扩展性**: 便于实现插件化架构
3. **通用性**: 可以编写通用的框架代码

### 缺点

1. **性能开销**: 反射操作比直接调用慢
2. **安全限制**: 可能破坏封装性
3. **代码复杂**: 反射代码难以理解和维护

## 使用建议

1. **谨慎使用**: 只在必要时使用反射
2. **缓存结果**: 缓存 Class、Method、Field 对象
3. **异常处理**: 妥善处理反射相关异常
4. **性能考虑**: 避免在性能敏感的代码中使用反射

## 参考资源

- Java 官方文档：[The Reflection API](https://docs.oracle.com/javase/tutorial/reflect/)
- 本项目 demo/reflection 示例代码
- 《Java 核心技术》反射章节

## 快速开始

```java
// 获取 Class 对象
Class<?> clazz = Class.forName("com.example.User");

// 创建实例
Object obj = clazz.newInstance();

// 获取方法并调用
Method method = clazz.getMethod("setName", String.class);
method.invoke(obj, "张三");

// 获取字段并赋值
Field field = clazz.getField("age");
field.set(obj, 25);
```

## 目录结构

```text
Reflection/
├── README.md                    # 本文件
├── 01-Class类.md               # Class 类详解
├── 02-Constructor类.md         # Constructor 类详解
├── 03-Method类.md              # Method 类详解
├── 04-Field类.md               # Field 类详解
├── 05-反射应用场景.md          # 实际应用场景
└── 06-反射最佳实践.md          # 最佳实践和注意事项
```
