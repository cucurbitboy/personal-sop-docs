---
firstRecorded: 2026-11-23
---

# Spring AOP 核心概念

## 1. 这个知识点是什么

**AOP（Aspect-Oriented Programming，面向切面编程）** 是一种编程范式，用于将横切关注点（Cross-cutting Concerns）从业务逻辑中分离出来。横切关注点是指那些散布在多个模块中的通用功能，如日志记录、性能监控、事务管理、权限校验等。

Spring AOP 基于**代理模式**实现，在运行时动态地将切面代码织入到目标对象的方法调用中，而不需要修改原有业务代码。

### 核心术语

- **切面（Aspect）**：横切关注点的模块化，包含切点和通知的定义。在 demo 中 `MethodAspect` 和 `MethodChecker` 就是切面类。
- **连接点（JoinPoint）**：程序执行过程中能够插入切面的点，通常是方法调用。Spring AOP 只支持方法级别的连接点。
- **切点（Pointcut）**：匹配连接点的表达式，定义了切面在哪些方法上生效。
- **通知（Advice）**：切面在特定连接点执行的动作，分为前置、后置、返回后、异常、环绕五种类型。
- **目标对象（Target Object）**：被一个或多个切面增强的对象，即业务逻辑类。
- **织入（Weaving）**：将切面应用到目标对象并创建代理对象的过程。Spring AOP 在运行时织入。

## 2. Demo 想表达什么

`demo/aop` 通过 s01-s05 五个模块演示了 Spring AOP 的完整使用流程：

- **s01**：XML 配置方式的 AOP，演示前置、后置、返回后、异常四种通知类型
- **s02**：环绕通知（Around）的使用，可以完全控制目标方法的执行
- **s03**：注解方式配置 AOP，使用 `@Aspect`、`@Around` 等注解
- **s04**：静态代理模式的实现，手动创建代理类
- **s05**：JDK 动态代理的实现，使用 `InvocationHandler` 和 `Proxy`

涉及文件：
- `s01/aspect/MethodAspect.java` - 切面类，包含多种通知方法
- `s01/resources/applicationContext.xml` - XML 配置 AOP
- `s02/aspect/MethodChecker.java` - 环绕通知示例
- `s03/aspect/MethodChecker.java` - 注解方式的切面
- `s04/service/UserServiceProxy.java` - 静态代理
- `s05/service/ProxyInvocationHandler.java` - JDK 动态代理

## 3. 核心代码解析

### 3.1 切面类定义（s01）

```java
public class MethodAspect {
    // 前置通知：在目标方法执行前执行
    public void printExecutionTime(JoinPoint joinPoint){
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss SSS");
        String now = sdf.format(new Date());
        String className = joinPoint.getTarget().getClass().getName();
        String methodName = joinPoint.getSignature().getName();
        System.out.println("---->" + now + ":" + className + "." + methodName);
        
        Object[] args = joinPoint.getArgs();
        System.out.println("---->参数个数:" + args.length);
        for(Object arg:args){
            System.out.println("---->参数:" + arg);
        }
    }

    // 返回后通知：方法正常返回后执行
    public void doAfterReturning(JoinPoint joinPoint, Object ret){
        System.out.println("<----返回后通知:" + ret);
    }
    
    // 异常通知：方法抛出异常后执行
    public void doAfterThrowing(JoinPoint joinPoint, Throwable th){
        System.out.println("<----异常通知:" + th.getMessage());
    }
    
    // 后置通知：方法执行后执行（无论是否异常）
    public void doAfter(JoinPoint joinPoint){
        System.out.println("<----触发后置通知");
    }
}
```

### 3.2 XML 配置 AOP（s01）

```xml
<bean id="methodAspect" class="com.imooc.spring.aop.aspect.MethodAspect"/>
<aop:config>
    <!-- 定义切点：匹配所有 Service 类的所有方法 -->
    <aop:pointcut id="pointcut" 
                  expression="execution(* com.imooc..*Service.*(..))"/>
    
    <!-- 定义切面 -->
    <aop:aspect ref="methodAspect">
        <!-- 前置通知 -->
        <aop:before method="printExecutionTime" pointcut-ref="pointcut"/>
        <!-- 返回后通知 -->
        <aop:after-returning method="doAfterReturning" 
                            returning="ret" 
                            pointcut-ref="pointcut"/>
        <!-- 异常通知 -->
        <aop:after-throwing method="doAfterThrowing" 
                           throwing="th" 
                           pointcut-ref="pointcut"/>
        <!-- 后置通知 -->
        <aop:after method="doAfter" pointcut-ref="pointcut"/>
    </aop:aspect>
</aop:config>
```

### 3.3 环绕通知（s02）

```java
public Object check(ProceedingJoinPoint pjp) throws Throwable {
    try {
        long startTime = new Date().getTime();
        Object ret = pjp.proceed();  // 执行目标方法
        long endTime = new Date().getTime();
        long duration = endTime - startTime;
        
        if(duration >= 1000){
            String className = pjp.getTarget().getClass().getName();
            String methodName = pjp.getSignature().getName();
            System.out.println("=======" + now + ":" + className + 
                             "." + methodName + "(" + duration + "ms)======");
        }
        return ret;
    } catch (Throwable throwable) {
        System.out.println("Exception message:" + throwable.getMessage());
        throw throwable;
    }
}
```

### 3.4 注解方式配置（s03）

```java
@Component
@Aspect
public class MethodChecker {
    @Around("execution(* com.imooc..*Service.*(..))")
    public Object check(ProceedingJoinPoint pjp) throws Throwable {
        // 环绕通知逻辑
    }
}
```

```xml
<!-- 启用组件扫描 -->
<context:component-scan base-package="com.imooc"/>
<!-- 启用 Spring AOP 注解模式 -->
<aop:aspectj-autoproxy/>
```

## 4. 相关 API / 语法 / 常用写法

### JoinPoint 接口常用方法

- `getTarget()` - 获取目标对象
- `getSignature()` - 获取方法签名
- `getSignature().getName()` - 获取方法名
- `getArgs()` - 获取方法参数数组
- `getThis()` - 获取代理对象

### ProceedingJoinPoint（环绕通知专用）

- `proceed()` - 执行目标方法
- `proceed(Object[] args)` - 修改参数后执行目标方法

### 通知注解

- `@Before` - 前置通知
- `@AfterReturning` - 返回后通知
- `@AfterThrowing` - 异常通知
- `@After` - 后置通知（finally）
- `@Around` - 环绕通知

### 切面注解

- `@Aspect` - 标记切面类
- `@Component` - 配合 `@Aspect` 使用，将切面注册为 Spring Bean
- `@Pointcut` - 定义可复用的切点表达式

## 5. 生产场景怎么用

### 日志记录

```java
@Aspect
@Component
public class LogAspect {
    @Around("execution(* com.company.service.*.*(..))")
    public Object logMethod(ProceedingJoinPoint pjp) throws Throwable {
        String methodName = pjp.getSignature().toShortString();
        log.info("开始执行: {}, 参数: {}", methodName, pjp.getArgs());
        
        long start = System.currentTimeMillis();
        Object result = pjp.proceed();
        long duration = System.currentTimeMillis() - start;
        
        log.info("执行完成: {}, 耗时: {}ms", methodName, duration);
        return result;
    }
}
```

### 权限校验

```java
@Aspect
@Component
public class PermissionAspect {
    @Before("@annotation(requiresPermission)")
    public void checkPermission(JoinPoint jp, RequiresPermission requiresPermission) {
        String[] permissions = requiresPermission.value();
        if (!SecurityUtils.hasAnyPermission(permissions)) {
            throw new UnauthorizedException("权限不足");
        }
    }
}
```

### 事务管理（Spring 内置）

```java
@Transactional  // Spring 通过 AOP 实现事务管理
public void transferMoney(Long from, Long to, BigDecimal amount) {
    accountDao.deduct(from, amount);
    accountDao.add(to, amount);
}
```

### 缓存处理

```java
@Aspect
@Component
public class CacheAspect {
    @Around("@annotation(cacheable)")
    public Object cache(ProceedingJoinPoint pjp, Cacheable cacheable) throws Throwable {
        String key = generateKey(pjp);
        Object cached = redisTemplate.get(key);
        if (cached != null) {
            return cached;
        }
        Object result = pjp.proceed();
        redisTemplate.set(key, result, cacheable.ttl());
        return result;
    }
}
```

### 接口限流

```java
@Aspect
@Component
public class RateLimitAspect {
    @Before("@annotation(rateLimit)")
    public void checkRateLimit(JoinPoint jp, RateLimit rateLimit) {
        String key = "rate:" + jp.getSignature().toShortString();
        if (!rateLimiter.tryAcquire(key, rateLimit.value())) {
            throw new TooManyRequestsException("请求过于频繁");
        }
    }
}
```

## 6. 容易踩的坑

### 自调用问题

**问题**：同一个类内部方法调用不会触发 AOP
```java
@Service
public class UserService {
    @Transactional
    public void methodA() {
        methodB();  // 不会触发 methodB 的事务
    }
    
    @Transactional
    public void methodB() {
        // ...
    }
}
```

**原因**：Spring AOP 基于代理，`this.methodB()` 调用的是目标对象而非代理对象。

**解决方案**：
1. 注入自己：`@Autowired private UserService self;` 然后调用 `self.methodB()`
2. 使用 `AopContext.currentProxy()`（需要开启 `expose-proxy=true`）
3. 拆分到不同类

### final 方法无法被代理

```java
public final void cannotBeProxied() {
    // Spring AOP 无法增强 final 方法
}
```

**原因**：CGLIB 代理通过继承实现，无法覆盖 final 方法。

### 切点表达式过于宽泛

```java
@Around("execution(* com.company..*.*(..))")  // 匹配所有方法，性能开销大
```

**建议**：精确匹配需要增强的方法，避免不必要的代理开销。

### 异常被切面吞掉

```java
@Around("...")
public Object around(ProceedingJoinPoint pjp) {
    try {
        return pjp.proceed();
    } catch (Throwable e) {
        log.error("异常", e);
        return null;  // 吞掉异常，调用方无法感知
    }
}
```

**正确做法**：记录日志后重新抛出异常。

### 通知执行顺序混乱

多个切面作用在同一个方法上时，执行顺序不确定。

**解决方案**：使用 `@Order(n)` 注解指定优先级，数字越小优先级越高。

## 7. 这个 Demo 可以怎么补强

- 可以补充 `@Pointcut` 定义可复用切点表达式的示例
- 演示多个切面的执行顺序（`@Order`）
- 补充自定义注解 + AOP 的组合用法（如 `@RequiresPermission`）
- 演示 `@DeclareParents` 引入新接口的高级用法
- 对比 JDK 动态代理和 CGLIB 代理的区别和选择时机

## 8. 一句话总结

Spring AOP 通过代理模式在运行时将横切关注点织入业务逻辑，核心是切点表达式定义「在哪增强」、通知类型定义「如何增强」；记住自调用不触发 AOP，这是最常见的坑。
