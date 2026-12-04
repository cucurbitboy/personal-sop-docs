---
firstRecorded: 2026-11-23
---

# JoinPoint 与 ProceedingJoinPoint

## 1. 这个知识点是什么

**JoinPoint（连接点）** 是 AOP 中的核心对象，代表程序执行过程中能够插入切面的点。在 Spring AOP 中，JoinPoint 特指**方法调用**。

Spring AOP 提供两个核心接口：
- **`JoinPoint`**：用于 `@Before`、`@After`、`@AfterReturning`、`@AfterThrowing` 通知，**只能读取**方法信息
- **`ProceedingJoinPoint`**：`JoinPoint` 的子接口，仅用于 `@Around` 通知，额外提供 `proceed()` 方法，**可以控制目标方法的执行**

两者的关系是「读取 vs 控制」：`JoinPoint` 只读观察，`ProceedingJoinPoint` 可以干预执行流程。

## 2. Demo 想表达什么

- **s01/MethodAspect.java** 演示了 `JoinPoint` 的基本使用：获取目标类、方法名、参数等信息
- **s02/MethodChecker.java** 演示了 `ProceedingJoinPoint` 的使用：通过 `proceed()` 执行目标方法，并监控执行时长

涉及文件：
- `s01/aspect/MethodAspect.java` - JoinPoint 使用
- `s02/aspect/MethodChecker.java` - ProceedingJoinPoint 使用
- `s03/aspect/MethodChecker.java` - 注解方式使用 ProceedingJoinPoint

## 3. 核心代码解析

### 3.1 JoinPoint 基本使用（s01）

```java
public void printExecutionTime(JoinPoint joinPoint){
    SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss SSS");
    String now = sdf.format(new Date());
    
    // 1. 获取目标对象（被代理的业务对象）
    String className = joinPoint.getTarget().getClass().getName();
    
    // 2. 获取方法签名，进而获取方法名
    String methodName = joinPoint.getSignature().getName();
    System.out.println("---->" + now + ":" + className + "." + methodName);
    
    // 3. 获取方法参数
    Object[] args = joinPoint.getArgs();
    System.out.println("---->参数个数:" + args.length);
    for(Object arg : args){
        System.out.println("---->参数:" + arg);
    }
}
```

### 3.2 ProceedingJoinPoint 使用（s02）

```java
public Object check(ProceedingJoinPoint pjp) throws Throwable {
    try {
        long startTime = new Date().getTime();
        
        // 关键：调用 proceed() 执行目标方法
        Object ret = pjp.proceed();
        
        long endTime = new Date().getTime();
        long duration = endTime - startTime;
        
        // 慢方法告警
        if(duration >= 1000){
            String className = pjp.getTarget().getClass().getName();
            String methodName = pjp.getSignature().getName();
            System.out.println("=======慢方法:" + className + "." + 
                             methodName + "(" + duration + "ms)======");
        }
        return ret;  // 必须返回执行结果
    } catch (Throwable throwable) {
        System.out.println("Exception message:" + throwable.getMessage());
        throw throwable;  // 重新抛出异常
    }
}
```

### 3.3 代码说明

- `joinPoint.getTarget()` 获取**原始目标对象**（业务类实例），不是代理对象
- `joinPoint.getSignature()` 返回 `Signature` 对象，通过它可以获取方法名、参数类型等元数据
- `joinPoint.getArgs()` 返回方法参数的数组，类型是 `Object[]`
- `pjp.proceed()` 会真正执行目标方法，返回值是目标方法的返回结果
- 环绕通知必须返回 `Object`，并传递目标方法的返回值，否则调用方拿不到结果

## 4. 相关 API / 语法 / 常用写法

### JoinPoint 完整 API

```java
public interface JoinPoint {
    // 获取目标对象（原始业务对象）
    Object getTarget();
    
    // 获取代理对象（AOP 生成的代理）
    Object getThis();
    
    // 获取方法参数数组
    Object[] getArgs();
    
    // 获取方法签名
    Signature getSignature();
    
    // 获取连接点的源码位置（行号等）
    SourceLocation getSourceLocation();
    
    // 获取连接点类型（如 "method-execution"）
    String getKind();
    
    // 获取静态部分（方法签名 + 源码位置）
    StaticPart getStaticPart();
    
    // 简短字符串表示
    String toShortString();
    
    // 完整字符串表示
    String toLongString();
}
```

### Signature 常用方法

```java
// 获取方法名
joinPoint.getSignature().getName();

// 获取完整方法声明
joinPoint.getSignature().toString();

// 转换为 MethodSignature 以获取更多信息
MethodSignature methodSig = (MethodSignature) joinPoint.getSignature();
Method method = methodSig.getMethod();  // 反射 Method 对象
Class<?> returnType = methodSig.getReturnType();  // 返回值类型
Class<?>[] parameterTypes = methodSig.getParameterTypes();  // 参数类型数组
String[] parameterNames = methodSig.getParameterNames();  // 参数名数组
```

### ProceedingJoinPoint 额外方法

```java
public interface ProceedingJoinPoint extends JoinPoint {
    // 执行目标方法（使用原始参数）
    Object proceed() throws Throwable;
    
    // 执行目标方法（使用修改后的参数）
    Object proceed(Object[] args) throws Throwable;
}
```

### 获取目标类的注解

```java
@Around("servicePointcut()")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    // 获取类上的注解
    Class<?> targetClass = pjp.getTarget().getClass();
    MyAnnotation classAnno = targetClass.getAnnotation(MyAnnotation.class);
    
    // 获取方法上的注解
    MethodSignature signature = (MethodSignature) pjp.getSignature();
    Method method = signature.getMethod();
    MyAnnotation methodAnno = method.getAnnotation(MyAnnotation.class);
    
    return pjp.proceed();
}
```

### 修改方法参数

```java
@Around("execution(* com.company.service.*.process(..))")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    Object[] args = pjp.getArgs();
    
    // 修改参数
    if (args.length > 0 && args[0] instanceof String) {
        args[0] = ((String) args[0]).trim().toLowerCase();
    }
    
    // 用修改后的参数执行
    return pjp.proceed(args);
}
```

### 修改返回值

```java
@Around("servicePointcut()")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    Object result = pjp.proceed();
    
    // 对结果进行包装
    if (result instanceof List) {
        return Collections.unmodifiableList((List<?>) result);
    }
    
    return result;
}
```

## 5. 生产场景怎么用

### 场景 1：接口参数日志记录

```java
@Aspect
@Component
public class ApiLogAspect {
    @Around("@within(org.springframework.web.bind.annotation.RestController)")
    public Object logApi(ProceedingJoinPoint pjp) throws Throwable {
        MethodSignature signature = (MethodSignature) pjp.getSignature();
        String methodName = signature.toShortString();
        String[] paramNames = signature.getParameterNames();
        Object[] args = pjp.getArgs();
        
        // 组装参数日志
        Map<String, Object> params = new HashMap<>();
        for (int i = 0; i < paramNames.length; i++) {
            params.put(paramNames[i], args[i]);
        }
        
        log.info("API调用: {}, 参数: {}", methodName, JSON.toJSONString(params));
        
        long start = System.currentTimeMillis();
        try {
            Object result = pjp.proceed();
            log.info("API返回: {}, 耗时: {}ms, 结果: {}", 
                methodName, System.currentTimeMillis() - start, result);
            return result;
        } catch (Exception e) {
            log.error("API异常: {}, 耗时: {}ms", 
                methodName, System.currentTimeMillis() - start, e);
            throw e;
        }
    }
}
```

### 场景 2：幂等性校验（基于注解和方法信息）

```java
@Aspect
@Component
public class IdempotentAspect {
    @Around("@annotation(idempotent)")
    public Object ensureIdempotent(ProceedingJoinPoint pjp, Idempotent idempotent) 
            throws Throwable {
        // 从参数中提取幂等键
        MethodSignature signature = (MethodSignature) pjp.getSignature();
        String[] paramNames = signature.getParameterNames();
        Object[] args = pjp.getArgs();
        
        String idempotentKey = null;
        for (int i = 0; i < paramNames.length; i++) {
            if (paramNames[i].equals(idempotent.keyParam())) {
                idempotentKey = String.valueOf(args[i]);
                break;
            }
        }
        
        // 检查幂等键
        String redisKey = "idempotent:" + signature.toShortString() + ":" + idempotentKey;
        Boolean exists = redisTemplate.hasKey(redisKey);
        if (Boolean.TRUE.equals(exists)) {
            throw new DuplicateRequestException("请勿重复提交");
        }
        
        // 执行方法
        Object result = pjp.proceed();
        
        // 记录幂等键
        redisTemplate.opsForValue().set(redisKey, "1", idempotent.ttl(), TimeUnit.SECONDS);
        
        return result;
    }
}
```

### 场景 3：参数脱敏日志

```java
@Aspect
@Component
public class SensitiveDataAspect {
    @Around("execution(* com.company.service.UserService.*(..))")
    public Object maskSensitiveData(ProceedingJoinPoint pjp) throws Throwable {
        Object[] args = pjp.getArgs();
        Object[] maskedArgs = new Object[args.length];
        
        for (int i = 0; i < args.length; i++) {
            if (args[i] instanceof String) {
                String value = (String) args[i];
                // 脱敏手机号、身份证等敏感信息
                maskedArgs[i] = SensitiveUtil.mask(value);
            } else {
                maskedArgs[i] = args[i];
            }
        }
        
        log.info("调用方法: {}, 脱敏参数: {}", 
            pjp.getSignature().toShortString(), 
            Arrays.toString(maskedArgs));
        
        return pjp.proceed();  // 用原始参数执行
    }
}
```

### 场景 4：基于参数的动态数据源切换

```java
@Aspect
@Component
public class DynamicDataSourceAspect {
    @Around("@annotation(dataSource)")
    public Object switchDataSource(ProceedingJoinPoint pjp, DataSource dataSource) 
            throws Throwable {
        String original = DataSourceContextHolder.get();
        try {
            DataSourceContextHolder.set(dataSource.value());
            return pjp.proceed();
        } finally {
            DataSourceContextHolder.set(original);
        }
    }
}
```

### 场景 5：链路追踪

```java
@Aspect
@Component
public class TracingAspect {
    @Around("execution(* com.company.service.*.*(..))")
    public Object trace(ProceedingJoinPoint pjp) throws Throwable {
        Signature signature = pjp.getSignature();
        Span span = tracer.buildSpan(signature.toShortString()).start();
        
        try (Scope scope = tracer.scopeManager().activate(span)) {
            // 在 span 中记录方法信息
            span.setTag("class", pjp.getTarget().getClass().getSimpleName());
            span.setTag("method", signature.getName());
            
            return pjp.proceed();
        } catch (Throwable ex) {
            span.setTag("error", true);
            span.log(Map.of("error.message", ex.getMessage()));
            throw ex;
        } finally {
            span.finish();
        }
    }
}
```

## 6. 容易踩的坑

### 坑 1：`getTarget()` 和 `getThis()` 的区别

```java
@Around("servicePointcut()")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    pjp.getTarget();  // 原始目标对象（真实的业务类）
    pjp.getThis();    // 代理对象（Spring 创建的代理）
    
    return pjp.proceed();
}
```

**区别**：
- `getTarget()`：原始对象，类型是 `UserService`（业务类）
- `getThis()`：代理对象，类型是 `UserService$$EnhancerByCGLIB$$xxx`

**使用建议**：通常用 `getTarget()`，除非你需要通过代理调用其他方法。

### 坑 2：`proceed()` 只能在 @Around 中使用

```java
// 错误：@Before 方法的参数不能是 ProceedingJoinPoint
@Before("servicePointcut()")
public void before(ProceedingJoinPoint pjp) {  // 运行时报错
    pjp.proceed();  // 非法
}

// 正确：@Before 只能用 JoinPoint
@Before("servicePointcut()")
public void before(JoinPoint jp) {
    // 只能读取信息，不能控制执行
}
```

### 坑 3：多次调用 `proceed()`

```java
// 错误：多次调用 proceed() 会导致目标方法重复执行
@Around("servicePointcut()")
public Object retry(ProceedingJoinPoint pjp) throws Throwable {
    Object result = pjp.proceed();  // 第一次执行
    if (result == null) {
        return pjp.proceed();  // 第二次执行，业务方法被调用两次
    }
    return result;
}
```

**正确做法**：有意为之的场景（如重试），需要确保业务方法是幂等的。

### 坑 4：忘记处理 Throwable

```java
// 错误：Throwable 没声明，Checked Exception 编译不过
@Around("servicePointcut()")
public Object around(ProceedingJoinPoint pjp) {  // 缺少 throws Throwable
    return pjp.proceed();  // 编译错误
}

// 正确
@Around("servicePointcut()")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    return pjp.proceed();
}
```

### 坑 5：参数类型转换问题

```java
// 错误：强制类型转换可能失败
@Around("execution(* *.process(..))")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    String param = (String) pjp.getArgs()[0];  // 如果实际不是 String 会抛 ClassCastException
    return pjp.proceed();
}

// 正确：先判断类型
@Around("execution(* *.process(..))")
public Object around(ProceedingJoinPoint pjp) throws Throwable {
    Object[] args = pjp.getArgs();
    if (args.length > 0 && args[0] instanceof String) {
        String param = (String) args[0];
        // ...
    }
    return pjp.proceed();
}
```

### 坑 6：getParameterNames() 返回 null

**问题**：编译时没有保留参数名时，`getParameterNames()` 返回 null 或 `arg0`、`arg1` 等占位名。

**解决**：
- Maven 项目在 `pom.xml` 中添加编译参数：
  ```xml
  <plugin>
      <artifactId>maven-compiler-plugin</artifactId>
      <configuration>
          <compilerArgs>
              <arg>-parameters</arg>
          </compilerArgs>
      </configuration>
  </plugin>
  ```
- 或者使用 `@Param` 等注解显式指定参数名

## 7. 这个 Demo 可以怎么补强

- 补充 `getThis()` 和 `getTarget()` 的对比示例
- 演示 `proceed(Object[] args)` 修改参数的实际用法
- 补充通过反射获取方法注解的示例
- 演示 `MethodSignature` 的详细用法
- 补充修改返回值的示例（加密、包装、过滤敏感字段）

## 8. 一句话总结

`JoinPoint` 只读、`ProceedingJoinPoint` 可控，记住核心三个方法：`getTarget()` 拿目标对象、`getSignature().getName()` 拿方法名、`getArgs()` 拿参数；要控制方法执行必须用 `@Around` + `ProceedingJoinPoint.proceed()`。
