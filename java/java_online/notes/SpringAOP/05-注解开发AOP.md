---
firstRecorded: 2026-11-23
---

# 注解开发 Spring AOP

## 1. 这个知识点是什么

**注解式 AOP** 是 Spring 2.0 引入的配置方式，使用 `@Aspect`、`@Before`、`@Around` 等注解直接在 Java 代码中定义切面和通知，相比 XML 方式更简洁、直观，是目前主流的配置方式。

注解开发的核心理念：**把切面当作普通的 Spring Bean**，通过注解标记它的身份和行为，Spring 容器在启动时自动识别并应用。

## 2. Demo 想表达什么

`s03` 模块演示了完整的注解式 AOP 配置：
- 切面类使用 `@Aspect` 和 `@Component` 注解
- 通知方法使用 `@Around` 注解直接写切点表达式
- 配置文件只需要 `<context:component-scan>` 和 `<aop:aspectj-autoproxy/>`

涉及文件：
- `s03/aspect/MethodChecker.java` - 注解式切面类
- `s03/resources/applicationContext.xml` - 极简 XML 配置
- `s03/SpringApplication.java` - 启动入口

## 3. 核心代码解析

### 3.1 注解式切面类（s03）

```java
package com.imooc.spring.aop.aspect;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

import java.text.SimpleDateFormat;
import java.util.Date;

@Component  // 标记为 Spring Bean，让容器管理
@Aspect     // 标记为切面类
public class MethodChecker {
    
    // 环绕通知 + 内联切点表达式
    @Around("execution(* com.imooc..*Service.*(..))")
    public Object check(ProceedingJoinPoint pjp) throws Throwable {
        try {
            long startTime = new Date().getTime();
            Object ret = pjp.proceed();
            long endTime = new Date().getTime();
            long duration = endTime - startTime;
            
            if(duration >= 1000){
                String className = pjp.getTarget().getClass().getName();
                String methodName = pjp.getSignature().getName();
                SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss SSS");
                String now = sdf.format(new Date());
                System.out.println("=======" + now + ":" + className + 
                                 "." + methodName + "(" + duration + "ms)======");
            }
            return ret;
        } catch (Throwable throwable) {
            System.out.println("Exception message:" + throwable.getMessage());
            throw throwable;
        }
    }
}
```

### 3.2 极简 XML 配置（s03）

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:context="http://www.springframework.org/schema/context"
       xmlns:aop="http://www.springframework.org/schema/aop"
       xmlns="http://www.springframework.org/schema/beans"
       xsi:schemaLocation="...">
    <!-- 1. 启用组件扫描，让 Spring 发现 @Component、@Service、@Aspect 等注解 -->
    <context:component-scan base-package="com.imooc"/>
    
    <!-- 2. 启用 Spring AOP 注解模式，让 @Aspect 注解生效 -->
    <aop:aspectj-autoproxy/>
</beans>
```

### 3.3 代码说明

- `@Component` 把切面类注册为 Spring Bean，否则 Spring 不会管理它
- `@Aspect` 标识这个类是一个切面，里面的 `@Before`/`@Around` 等注解才会被识别
- `@Around("execution(...)")` 直接在注解中写切点表达式，不需要单独定义 `<aop:pointcut>`
- `<aop:aspectj-autoproxy/>` 是关键开关，**启用 AspectJ 风格的自动代理**
- 相比 XML 方式，注解式减少了大量的 `<aop:config>`、`<aop:aspect>`、`<aop:before>` 配置

## 4. 相关 API / 语法 / 常用写法

### 注解式 AOP 完整示例

```java
@Aspect
@Component
@Slf4j
public class CompleteAspect {
    
    // 1. 使用 @Pointcut 定义可复用的切点
    @Pointcut("execution(* com.company.service.*.*(..))")
    public void servicePointcut() {}
    
    @Pointcut("@annotation(com.company.annotation.Log)")
    public void logAnnotation() {}
    
    // 2. 组合切点（通过方法名引用）
    @Pointcut("servicePointcut() && logAnnotation()")
    public void loggableServiceMethod() {}
    
    // 3. 前置通知
    @Before("servicePointcut()")
    public void before(JoinPoint jp) {
        log.info("Before: {}", jp.getSignature());
    }
    
    // 4. 返回后通知，获取返回值
    @AfterReturning(value = "servicePointcut()", returning = "result")
    public void afterReturning(JoinPoint jp, Object result) {
        log.info("AfterReturning: {}, result: {}", jp.getSignature(), result);
    }
    
    // 5. 异常通知
    @AfterThrowing(value = "servicePointcut()", throwing = "ex")
    public void afterThrowing(JoinPoint jp, Throwable ex) {
        log.error("AfterThrowing: {}", jp.getSignature(), ex);
    }
    
    // 6. 后置通知
    @After("servicePointcut()")
    public void after(JoinPoint jp) {
        log.info("After: {}", jp.getSignature());
    }
    
    // 7. 环绕通知
    @Around("servicePointcut()")
    public Object around(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.currentTimeMillis();
        try {
            return pjp.proceed();
        } finally {
            log.info("Around: {}, time: {}ms", 
                pjp.getSignature(), System.currentTimeMillis() - start);
        }
    }
}
```

### Spring Boot 中的配置

Spring Boot 更简单，只需要：

```java
@Configuration
@EnableAspectJAutoProxy  // 等价于 <aop:aspectj-autoproxy/>
public class AopConfig {
}
```

实际上 Spring Boot 的 `spring-boot-starter-aop` starter 已经自动开启了 AOP，只需要：
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-aop</artifactId>
</dependency>
```

然后直接写切面类即可。

### 注入参数到通知方法

```java
// 1. 注入 JoinPoint（放在第一个参数）
@Before("servicePointcut()")
public void before(JoinPoint jp) { }

// 2. 注入方法参数（通过 args 表达式绑定）
@Before("servicePointcut() && args(id, name)")
public void before(Long id, String name) { }

// 3. 注入注解对象
@Before("@annotation(log)")
public void before(Log log) {
    String value = log.value();
}

// 4. 同时注入 JoinPoint、注解、参数
@Before("@annotation(log) && args(id, ..)")
public void before(JoinPoint jp, Log log, Long id) { }
```

### 组合切点表达式

```java
@Aspect
@Component
public class ComposedAspect {
    
    @Pointcut("execution(* com.company.service.*.*(..))")
    public void inService() {}
    
    @Pointcut("execution(* com.company.dao.*.*(..))")
    public void inDao() {}
    
    @Pointcut("@annotation(org.springframework.transaction.annotation.Transactional)")
    public void transactional() {}
    
    // 组合切点：service 或 dao 层的方法
    @Pointcut("inService() || inDao()")
    public void inServiceOrDao() {}
    
    // 组合切点：service 层且带事务注解的方法
    @Around("inService() && transactional()")
    public Object txService(ProceedingJoinPoint pjp) throws Throwable {
        return pjp.proceed();
    }
}
```

### AspectJ 风格的自定义注解

```java
// 1. 定义注解
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface PerformanceLog {
    String description() default "";
    long threshold() default 1000L;
}

// 2. 切面处理
@Aspect
@Component
public class PerformanceLogAspect {
    
    @Around("@annotation(perfLog)")
    public Object measure(ProceedingJoinPoint pjp, PerformanceLog perfLog) 
            throws Throwable {
        long start = System.currentTimeMillis();
        try {
            return pjp.proceed();
        } finally {
            long duration = System.currentTimeMillis() - start;
            if (duration > perfLog.threshold()) {
                log.warn("慢方法: {} ({}), 耗时: {}ms", 
                    pjp.getSignature(), perfLog.description(), duration);
            }
        }
    }
}

// 3. 使用
@PerformanceLog(description = "查询用户信息", threshold = 500)
public User findById(Long id) {
    return userDao.findById(id);
}
```

## 5. 生产场景怎么用

### 场景 1：Spring Boot 项目结构

```text
src/main/java/com/company/
├── config/
│   └── AopConfig.java            # AOP 配置
├── annotation/
│   ├── Log.java                  # 自定义注解
│   ├── RequiresPermission.java
│   └── RateLimit.java
├── aspect/
│   ├── LogAspect.java            # 日志切面
│   ├── PermissionAspect.java     # 权限切面
│   ├── RateLimitAspect.java      # 限流切面
│   └── CacheAspect.java          # 缓存切面
└── service/
    └── UserService.java          # 使用切面的业务类
```

### 场景 2：日志切面（完整示例）

```java
// 注解定义
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface OperationLog {
    String type();        // 操作类型
    String description(); // 操作描述
}

// 切面实现
@Aspect
@Component
@Slf4j
public class OperationLogAspect {
    
    @Autowired
    private OperationLogRepository logRepository;
    
    @Around("@annotation(opLog)")
    public Object logOperation(ProceedingJoinPoint pjp, OperationLog opLog) 
            throws Throwable {
        OperationLogEntity entity = new OperationLogEntity();
        entity.setType(opLog.type());
        entity.setDescription(opLog.description());
        entity.setOperator(SecurityUtils.getCurrentUsername());
        entity.setMethod(pjp.getSignature().toShortString());
        entity.setParams(JSON.toJSONString(pjp.getArgs()));
        entity.setStartTime(LocalDateTime.now());
        
        try {
            Object result = pjp.proceed();
            entity.setStatus("SUCCESS");
            entity.setResult(JSON.toJSONString(result));
            return result;
        } catch (Throwable ex) {
            entity.setStatus("FAILED");
            entity.setErrorMessage(ex.getMessage());
            throw ex;
        } finally {
            entity.setEndTime(LocalDateTime.now());
            logRepository.save(entity);
        }
    }
}

// 使用
@Service
public class UserService {
    @OperationLog(type = "USER", description = "删除用户")
    public void deleteUser(Long id) {
        // ...
    }
}
```

### 场景 3：分布式锁

```java
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface DistributedLock {
    String key();
    long timeout() default 5000;
}

@Aspect
@Component
public class DistributedLockAspect {
    
    @Autowired
    private RedisLockRegistry lockRegistry;
    
    @Around("@annotation(distributedLock)")
    public Object lock(ProceedingJoinPoint pjp, DistributedLock distributedLock) 
            throws Throwable {
        // 使用 SpEL 解析 key
        String lockKey = parseSpel(distributedLock.key(), pjp);
        Lock lock = lockRegistry.obtain(lockKey);
        
        boolean acquired = lock.tryLock(distributedLock.timeout(), TimeUnit.MILLISECONDS);
        if (!acquired) {
            throw new LockAcquisitionException("获取分布式锁失败: " + lockKey);
        }
        
        try {
            return pjp.proceed();
        } finally {
            lock.unlock();
        }
    }
}
```

### 场景 4：API 接口限流

```java
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {
    int qps() default 10;
}

@Aspect
@Component
public class RateLimitAspect {
    
    private final Map<String, RateLimiter> limiters = new ConcurrentHashMap<>();
    
    @Around("@annotation(rateLimit)")
    public Object limit(ProceedingJoinPoint pjp, RateLimit rateLimit) throws Throwable {
        String key = pjp.getSignature().toLongString();
        RateLimiter limiter = limiters.computeIfAbsent(key, 
            k -> RateLimiter.create(rateLimit.qps()));
        
        if (!limiter.tryAcquire()) {
            throw new TooManyRequestsException("请求过于频繁");
        }
        
        return pjp.proceed();
    }
}
```

### 场景 5：读写分离

```java
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface DataSource {
    DataSourceType value() default DataSourceType.MASTER;
}

public enum DataSourceType {
    MASTER, SLAVE
}

@Aspect
@Component
@Order(1)  // 确保在事务切面之前执行
public class DataSourceAspect {
    
    @Around("@annotation(dataSource)")
    public Object switchDataSource(ProceedingJoinPoint pjp, DataSource dataSource) 
            throws Throwable {
        DataSourceContextHolder.set(dataSource.value());
        try {
            return pjp.proceed();
        } finally {
            DataSourceContextHolder.clear();
        }
    }
}
```

## 6. 容易踩的坑

### 坑 1：忘记 @Component

```java
// 错误：切面类没有 @Component，Spring 不会扫描
@Aspect
public class MyAspect {
    @Before("servicePointcut()")
    public void before() { }  // 永远不会被调用
}

// 正确
@Aspect
@Component
public class MyAspect {
    @Before("servicePointcut()")
    public void before() { }
}
```

### 坑 2：忘记 @EnableAspectJAutoProxy

```java
// Spring 项目，忘记启用 AOP
@Configuration
public class AppConfig { }  // 切面不生效

// 正确
@Configuration
@EnableAspectJAutoProxy
public class AppConfig { }
```

**注意**：Spring Boot 的 `spring-boot-starter-aop` 已自动配置，不需要手动加 `@EnableAspectJAutoProxy`。

### 坑 3：@Pointcut 方法必须 public 且返回 void

```java
// 错误
@Pointcut("execution(* com.company.service.*.*(..))")
private int servicePointcut() { return 0; }  // 必须 void 且可访问

// 正确
@Pointcut("execution(* com.company.service.*.*(..))")
public void servicePointcut() {}
```

### 坑 4：切面作用在接口上

```java
// 错误：切点表达式指向接口，但 Spring AOP 作用在实现类
@Around("execution(* com.company.service.UserService.*(..))")
// UserService 如果是接口，要改用 "+"

// 正确
@Around("execution(* com.company.service.UserService+.*(..))")
```

### 坑 5：切面自己被切面代理导致循环

```java
// 错误：切面类的切点包含自己
@Aspect
@Component
public class LogAspect {
    // 切点过宽，把自己也包括进去了
    @Around("execution(* com.company..*.*(..))")
    public Object log(ProceedingJoinPoint pjp) throws Throwable {
        // 可能导致无限递归
    }
}

// 正确：排除自己
@Around("execution(* com.company..*.*(..)) && !within(com.company.aspect..*)")
```

### 坑 6：注解继承问题

```java
// 问题：@Transactional 等 Spring 注解默认不会被子类继承
public class BaseService {
    @Transactional
    public void parentMethod() { }
}

public class UserService extends BaseService {
    // parentMethod 被继承，但 @Transactional 不会在子类方法上生效
}
```

**解决**：使用 `@Inherited` 注解的元注解，或者在子类重写方法并加注解。

### 坑 7：参数绑定名称冲突

```java
// 错误：切点表达式中的参数名和方法参数名必须一致
@Before("args(id) && this(service)")
public void before(Long userId, UserService svc) { }  // 参数名不匹配

// 正确
@Before("args(id) && this(service)")
public void before(Long id, UserService service) { }
```

## 7. 这个 Demo 可以怎么补强

- 补充 `@Pointcut` 定义可复用切点的示例
- 演示多个切面的 `@Order` 执行顺序
- 补充自定义注解 + `@annotation` 的组合示例
- 演示 `@EnableAspectJAutoProxy(exposeProxy = true)` 解决自调用问题
- 演示 Spring Boot 中的零配置用法
- 补充 SpEL 在注解中的使用

## 8. 一句话总结

注解式 AOP 的三个核心注解：`@Aspect` 声明切面、`@Component` 让 Spring 管理、`@Around`/`@Before` 等定义通知；配置方只需要 `@EnableAspectJAutoProxy`（XML 中是 `<aop:aspectj-autoproxy/>`）；Spring Boot 连这一步都省了。
