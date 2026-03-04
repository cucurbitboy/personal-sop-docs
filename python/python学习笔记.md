# python学习笔记

## 学习文档[阮一峰文档](https://liaoxuefeng.com/books/python/history/index.html)

1. ASCII编码是1个字节，而Unicode编码通常是2个字节。一个字节8个bit表示一个字符，而Unicode编码是16个bit表示一个字符。一个字节最大255（二进制11111111=十进制255），而Unicode编码最大65535（二进制1111111111111111=十进制65535）
   字母【A】用ASCII编码是十进制的65，二进制的01000001。A的Unicode编码是00000000 01000001
   汉字【中】已经超出了ASCII编码的范围，用Unicode编码是十进制的20013，二进制的01001110 00101101
2. ASCII->Unicode->UTF-8 (UTF-8就会节约空间，如果【A】就是01000001，不会前面补00000000造成空间浪费)。故而在计算机内存中，统一使用Unicode编码，当需要保存到硬盘或者需要传输的时候，就转换为UTF-8编码

### 字符串中常用的字符说明

% 是旧式字符串格式化的操作符
%s 表示字符串占位符，%d 表示整数，%f 表示浮点数等
建议新代码使用 f-string（如 f'...{var}...'）代替 % 格式化

### """..."""：文档字符串（docstring），用于描述函数、类、模块的作用和使用方法

和注释效果差不多，但它可以被 Python 工具链识别和提取并用于生成文档。可以通过 `help()` 函数查看文档字符串。通过get_weather.__doc__

### 数据类型与常用方法速查

| 类型      | 示例                     | 常用方法（含简要说明）                                                              |
| --------- | ------------------------ | ----------------------------------------------------------------------------------- |
| int       | `a = 3`                  | `bit_length()` 二进制位数；`to_bytes()` 转字节；`from_bytes()` 字节转整数           |
| float     | `b = 3.14`               | `is_integer()` 判断是否为整数；`hex()` 十六进制表示；`as_integer_ratio()` 分数形式  |
| str       | `s = "hello"`            | `split()` 分割；`strip()` 去空白；`replace()` 替换；`join()` 拼接；`find()` 查找    |
| bool      | `flag = True`            | `__int__()` 转 0/1；`__str__()` 转 "True"/"False"                                   |
| list      | `lst = [1,2,3]`          | `append()` 追加；`pop()` 弹出；`sort()` 排序；`reverse()` 反转；`count()` 计数      |
| tuple     | `t = (1,2,3)`            | `count()` 计数；`index()` 索引；不可变，无增删改方法                                |
| dict      | `d = {"k":1}`            | `get()` 安全取值；`keys()` 所有键；`values()` 所有值；`pop()` 删除；`update()` 更新 |
| set       | `s = {1,2,3}`            | `add()` 添加；`remove()` 删除；`union()` 并集；`intersection()` 交集                |
| bytes     | `b = b"abc"`             | `decode()` 转字符串；`hex()` 十六进制；`fromhex()` 十六进制转字节                   |
| bytearray | `ba = bytearray(b"abc")` | 可变字节序列，支持 `append()`、`insert()`、`extend()` 等                            |
| NoneType  | `x = None`               | 单例，无公有方法，常用于占位或默认空值                                              |

### 特殊属性（双下划线属性速查）

| 属性名            | 示例                                              | 说明                                                                                  |
| ----------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `__name__`        | `if __name__ == "__main__":`                      | 模块被直接运行时值为 `"__main__"`，被导入时为模块名；常用于写“可执行又可被导入”的脚本 |
| `__file__`        | `print(__file__)`                                 | 当前模块的完整路径（字符串），交互式环境可能为 `None`                                 |
| `__doc__`         | `print(str.__doc__)`                              | 对象/模块的文档字符串（即首行三引号注释），无文档则为 `None`                          |
| `__package__`     | `print(__package__)`                              | 模块所在包名，顶级模块为 `""`，命名空间包可能为 `None`                                |
| `__path__`        | `print(json.__path__)`                            | 包目录列表，普通模块无此属性；用于定位子模块                                          |
| `__all__`         | `__all__ = ["foo", "bar"]`                        | 定义 `from module import *` 时导出的公开名称列表                                      |
| `__dict__`        | `obj.__dict__`                                    | 对象或模块的命名空间字典，可直接读写属性                                              |
| `__class__`       | `x = 3; x.__class__`                              | 实例所属类，等价于 `type(x)`                                                          |
| `__module__`      | `int.__module__`                                  | 定义该对象（类、函数等）的模块名                                                      |
| `__bases__`       | `class A(B,C): pass` → `A.__bases__`              | 类的直接基类元组，支持多重继承                                                        |
| `__mro__`         | `A.__mro__`                                       | 方法解析顺序元组，决定多继承时方法查找路径                                            |
| `__slots__`       | `class A: __slots__ = ('x',)`                     | 限制实例属性，节省内存，无 `__dict__`                                                 |
| `__annotations__` | `def f(x: int) -> str: ...` → `f.__annotations__` | 存放函数/类/模块的类型注解字典                                                        |
| `__globals__`     | `func.__globals__`                                | 函数所在模块的全局命名空间字典                                                        |
| `__code__`        | `func.__code__`                                   | 函数字节码对象，含行号、变量名等                                                      |
| `__closure__`     | 闭包函数 → `f.__closure__`                        | 闭包引用的自由变量元组，每个元素是 cell 对象                                          |
| `__defaults__`    | `def f(a, b=1): ...` → `f.__defaults__`           | 函数默认参数值元组                                                                    |
| `__kwdefaults__`  | `def f(*, x=1): ...` → `f.__kwdefaults__`         | 仅限关键字默认参数字典                                                                |
| `__self__`        | 绑定方法 → `method.__self__`                      | 方法绑定的实例对象，未绑定则为 `None`                                                 |
| `__func__`        | 绑定方法 → `method.__func__`                      | 原始函数对象                                                                          |
| `__import__`      | `builtins.__import__`                             | 内置导入钩子，可被重载实现自定义导入逻辑                                              |

> 以上属性均以双下划线包围，属于 Python 数据模型的“魔术”接口，日常调试、元编程、框架开发时高频使用。
> 类似\_xxx和**xxx这样的函数或变量就是非公开的（private），不应该被直接引用，比如\_abc，**abc

### 装饰器（Decorator）为了__name__ 不变，需要使用functools.wraps装饰器

```python
import functools

def log(text):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kw):
            print('%s %s():' % (text, func.__name__))
            return func(*args, **kw)
        return wrapper
    return decorator
```

#### 、\*args（tuple，位置参数） 和 \*\*kwargs （dict, 关键字参数） 一起用，必须准信参数顺序

```python
# * 解包列表/元组 → 位置参数
def add(a, b, c):
    return a + b + c
nums = [1, 2, 3]
result = add(*nums)  # 等价于 add(1, 2, 3)
print(result)  # 6
# ** 解包字典 → 关键字参数
def create_user(name, age):
    return f"User: {name}, Age: {age}"
info = {"name": "Bob", "age": 30}
result = create_user(**info)  # 等价于 create_user(name="Bob", age=30)
print(result)  # User: Bob, Age: 30
----------------------------
def log(message, *args, **kwargs):
    print("消息:", message)
    print("额外位置参数:", args)
    print("额外关键字参数:", kwargs)

log("Error", "file.txt", "line 42", level="CRITICAL", user="admin")
# 消息: Error
# 额外位置参数: ('file.txt', 'line 42')
# 额外关键字参数: {'level': 'CRITICAL', 'user': 'admin'}
```

| 语法     | 接收类型                       | 存储类型                   | 调用示例         | 函数内访问    |
| -------- | ------------------------------ | -------------------------- | ---------------- | ------------- |
| `*args`  | 位置参数<br>`func(1, 2, 3)`    | `tuple`<br>`(1, 2, 3)`     | `func(*[1,2,3])` | `args[0]`     |
| `kwargs` | 关键字参数<br>`func(a=1, b=2)` | `dict`<br>`{'a':1, 'b':2}` | `func({'a':1})`  | `kwargs['a']` |

- 能被 json.dumps() 序列化的 dict，一定能被 JSON.parse() 解析，问题不在于 dict 本身，而在于它是否符合 JSON 数据规范！

### 偏函数（Partial Function）简而言之就是固定一个函数的某些默认值参数，返回一个新的函数

```python
from functools import partial

# 定义一个函数，接收多个参数
def add(a, b, c):
    return a + b + c

# 创建一个偏函数，固定第一个参数为 10
partial_add = partial(add, 10)

# 调用偏函数，只需要提供剩余的参数
result = partial_add(20, 30)  # 等价于 add(10, 20, 30)
print(result)  # 60
```

#### 模块：每一个包目录下面都会有一个__init__.py的文件，这个文件是必须存在的，否则，Python就把这个目录当成普通目录，而不是一个包。模块名就是xxx.xx.x

#### 推导式（Comprehension）

```python
[表达式 for 变量 in 列表 if 条件]
[out_exp_res for out_exp in input_list if condition]
>>> names = ['Bob','Tom','alice','Jerry','Wendy','Smith']
>>> new_names = [name.upper()for name in names if len(name)>3]
>>> print(new_names)
['ALICE', 'JERRY', 'WENDY', 'SMITH']
```

#### with 语句

```python
# 打开文件并手动关闭，代码冗长，容易忘记关闭，使用with语句自动关闭
try:
    f = open('file.txt', 'r')
    content = f.read()
    print(content)
finally:
    if f:
        f.close()
# 打开文件并自动关闭
# with expression [as variable]:
#     # 代码块
# expression 返回一个支持上下文管理协议的对象；as variable 是可选的，用于将表达式结果赋值给变量；代码块执行完毕后，自动调用清理方法
with open('file.txt', 'r') as f:
    content = f.read()
    print(content)
```

#### 匿名函数用使用lambda

```python
def myfunc(n):
  return lambda a : a * n
print(myfunc(2)(3)) # 6
# 案例1：性能对比：列表推导式 > map() > for 循环
numbers = [1, 2, 3, 4, 5] # list数据值平方
# 列表推导式
squared = [x ** 2 for x in numbers]
# map + lambda （这里的map和js用法不一样map(function, iterable)返回列表迭代器所以需要用list转换）
squared = list(map(lambda x: x ** 2, numbers))
# for 循环
squared = []
for x in numbers:
    squared.append(x ** 2)

# 相对于js-map，这里的map一般都是配置lambda表达式使用
# map科普：惰性求值，只是有在需要时才计算，针对大列表内存友好
numbers = range(1000000)
mapped = map(lambda x: x**2, numbers)  # 几乎不占内存！
# 只有当你遍历时才计算
first_5 = list(mapped)[:5]  # 计算前5个 [0, 1, 4, 9, 16]

# 案例2： lambda 只能写表达式，不能写语句！
# 正确写法（三元表达式）：
squared = list(map(lambda x: x if x>0 else 0, numbers))
# 错误写法：
# squared = list(map(lambda x: if x>0: x else 0, numbers))  # SyntaxError!
# 或者定义函数
# 或定义普通函数
def positive_or_zero(x):
    return x if x > 0 else 0
squared = list(map(positive_or_zero, numbers))
```

## 进程

linux/mac创建进程用fork，windows创建进程用multiprocessing模块。
有了fork调用，一个进程在接到新任务时就可以复制出一个子进程来处理新任务，常见的Apache服务器就是由父进程监听端口，每当有新的http请求时，就fork出子进程来处理新的http请求
