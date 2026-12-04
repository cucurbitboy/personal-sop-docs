---
firstRecorded: 2026-11-23
---

# 设计模式学习笔记

## 概述

设计模式是软件开发中经过验证的、可重用的解决方案,用于解决常见的设计问题。本笔记基于工厂模式示例项目,系统整理了常见的设计模式。

## 设计模式分类

### 创建型模式（Creational Patterns）

负责对象的创建,将对象的创建与使用分离。

1. [工厂方法模式 (Factory Method)](./01-工厂方法模式.md) ⭐
2. 抽象工厂模式 (Abstract Factory)（待补笔记）
3. [单例模式 (Singleton)](./03-单例模式.md) ⭐
4. [建造者模式 (Builder)](./04-建造者模式.md)
5. 原型模式 (Prototype)（待补笔记）

### 结构型模式（Structural Patterns）

关注类和对象的组合,通过继承和组合来获得更强大的功能。

6. [适配器模式 (Adapter)](./06-适配器模式.md) ⭐
7. [装饰器模式 (Decorator)](./07-装饰器模式.md) ⭐
8. [代理模式 (Proxy)](./08-代理模式.md) ⭐
9. 外观模式 (Facade)（待补笔记）
10. 桥接模式 (Bridge)（待补笔记）
11. 组合模式 (Composite)（待补笔记）
12. 享元模式 (Flyweight)（待补笔记）

### 行为型模式（Behavioral Patterns）

关注对象之间的通信和职责分配。

13. [策略模式 (Strategy)](./13-策略模式.md) ⭐
14. [观察者模式 (Observer)](./14-观察者模式.md) ⭐
15. [模板方法模式 (Template Method)](./15-模板方法模式.md) ⭐
16. 命令模式 (Command)（待补笔记）
17. 责任链模式 (Chain of Responsibility)（待补笔记）
18. 状态模式 (State)（待补笔记）
19. 迭代器模式 (Iterator)（待补笔记）
20. 中介者模式 (Mediator)（待补笔记）
21. 备忘录模式 (Memento)（待补笔记）
22. 访问者模式 (Visitor)（待补笔记）
23. 解释器模式 (Interpreter)（待补笔记）

## 设计原则

### SOLID 原则

- **S** - 单一职责原则 (Single Responsibility Principle)
- **O** - 开闭原则 (Open-Closed Principle)
- **L** - 里氏替换原则 (Liskov Substitution Principle)
- **I** - 接口隔离原则 (Interface Segregation Principle)
- **D** - 依赖倒置原则 (Dependency Inversion Principle)

### 其他重要原则

- 迪米特法则 (Law of Demeter)
- 合成复用原则 (Composite Reuse Principle)

## 学习建议

1. **从常用模式开始**: 标记⭐的是最常用的模式,建议优先学习
2. **理解而非记忆**: 重点理解每个模式解决的问题和应用场景
3. **结合实践**: 在实际项目中尝试应用这些模式
4. **避免过度设计**: 不要为了使用模式而使用模式

## 参考资源

- 《设计模式:可复用面向对象软件的基础》(GoF)
- 《Head First 设计模式》
- 本项目 demo/factory 示例代码
