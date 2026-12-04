---
firstRecorded: 2026-02-12
---

# Python 学习笔记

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
| dict      | `d = {"k":1}`            | `get(键, 默认值)` 安全取值；`keys()` 所有键；`values()` 所有值；`pop()` 删除；`update()` 更新; `items()所有键值对` |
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

## 继承写法Class A(B,C)

```python
class LLM:
	# __init__方法构造函数，创建对象时自动调用，相当于类里的静态方法static
    def __init__(self, model_name):
        self.model_name = model_name
    
    def generate(self, prompt):
        return f"Base LLM response to: {prompt}"

class QwenLLM(LLM):  # ← 这就是继承！
    def generate(self, prompt):  # 重写父类方法
        return f"Qwen says: {prompt.upper()}"

# 使用
model = QwenLLM("qwen-max")
print(model.model_name)      # qwen-max （继承自 LLM.__init__）
print(model.generate("hi"))  # Qwen says: HI （使用子类方法）

# 构造函数需要显式调用父类（如果重写了 __init__）
class QwenLLM(LLM):
    def __init__(self, model_name, api_key):
        super().__init__(model_name)  # ← 必须手动调用父类初始化
        self.api_key = api_key
```

## Flask 是一个使用 Python 编写的轻量级 Web 应用框架，常被称为“微框架”（Microframework）

from flask import Flask

app = Flask(__name__)

@app.route('/')
def hello():
    return "Hello, Flask!"

if __name__ == '__main__':
    app.run(debug=True)

## LLMOps（Large Language Model Operations，大语言模型运维）是专门针对大语言模型（LLM）全生命周期管理的一套方法论、工具和最佳实践体系。

## LLMOpus相比MLOps不止处理结构化/半结构化数据，让企业重ERP/CRM装箱LLMOps

## Flask-SQLAlchemy 负责“建”和“用”，而 Flask-Migrate 负责“管”和“改”

```python
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///app.db'
db = SQLAlchemy(app)

# 1. 遵循规范：继承 db.Model，显式定义 __tablename__，使用标准字段类型
class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<User {self.username}>'

# 2. 增删改查 (CRUD) 原生操作示例
def crud_example():
    # 【增】
    new_user = User(username='alice', email='alice@example.com')
    db.session.add(new_user)
    db.session.commit()  # 统一采用 db.session 原生方式提交

    # 【查】
    user = User.query.filter_by(username='alice').first()

    # 【改】
    if user:
        user.email = 'new_alice@example.com'
        db.session.commit()

    # 【删】
    if user:
        db.session.delete(user)
        db.session.commit()
# read/update查询（Read）只用cls(表示类本身class)在 Flask-SQLAlchemy 中，当你继承 db.Model 时，Flask 会自动为这个模型类注入一个 query 属性（即 User.query）。由于我们在基类中定义了 model = User，所以 cls.model.query 实际上等同于 User.query。这是模型类自带的查询接口，不需要经过底层的 session。
# add/delte需要db(SQLALchemy数据库会话实例)，你创建/删除了一个普通的 Python 对象（如 User(name="test")），此时它只存在于内存中。你必须显式地告诉 SQLAlchemy 的会话（Session）：“把这个对象加入待提交队列”，因此必须调用 db.session.add(instance)
# **cls 操作的是对象层面的属性和查询接口，而 db.session 管理的是底层的事务和数据库状态变更。**
#  架构优化：封装 BaseRepository 减少重复代码 优化 SQLAlchemy 核心类
class BaseRepository:
    """
    通用数据访问层基类
    封装了 session 的提交与回滚，确保业务逻辑一致性
    """
    model = None  # 子类需要指定对应的模型

    @classmethod
    def save(cls, instance):
        """统一保存（新增或更新）"""
        try:
            db.session.add(instance)
            db.session.commit()
            return instance
        except Exception as e:
            db.session.rollback()  # 发生异常自动回滚
            raise e

    @classmethod
    def delete(cls, instance):
        """统一删除"""
        try:
            db.session.delete(instance)
            db.session.commit()
            return True
        except Exception as e:
            db.session.rollback()
            raise e

    @classmethod
    def get_by_id(cls, id):
        """根据主键查询"""
        return cls.model.query.get(id)

# 4. 业务层继承基类，实现极简代码
class UserRepository(BaseRepository):
    model = User  # 绑定模型

# 5. 在路由或 Service 中调用，告别重复的 add/commit
def create_user(username, email):
    user = User(username=username, email=email)
    # 一行代码完成保存，无需手动 commit
    return UserRepository.save(user) 
	
	
	# 6. 使用上下文管理器自动处理事务
def transfer_funds(from_user, to_user, amount):
    with db.session.begin():
        # 在 with 块内，所有数据库操作共享同一个事务
        from_user.balance -= amount
        to_user.balance += amount
        
        # 无需手动写 db.session.commit()
        # 如果发生异常，会自动回滚上述两步操作
```

## Langchain采用Diataxis文档组织哲学：教程、操作指南、参考与解释

## langchain： Models, Prompts, Indexes, Memory, Chains, Agents

```python
# -u 表示强制升级（upgrade）必须同时安装 langchain 和 langchain-community，否则会报错（例如找不到 ChatPromptTemplate、FAISS 等）
# pip install -u langchain==0.2.1 langchain-community==0.2.1
pip install langchain langchain-community langchain-core
```
| 包名 | 作用 | 关键说明 |
|------|------|----------|
| `langchain-core` | 基础抽象层 | ✅ 最核心的依赖<br>• 提供 `Runnable` 接口（LCEL 的基础）<br>• 定义 `Message`, `PromptValue`, `OutputParser` 等基础类型<br>• 所有其他包都依赖它 |
| `langchain-community` | 第三方集成包 | ✅ 日常开发最常用的包<br>• 包含：文档加载器（PDF/网页）、文本切分器、向量数据库（Chroma/FAISS）、检索器、工具（Search, Calculator）、聊天模板等<br>• 部分功能已进一步拆为轻量级子包（如 `langchain-openai`），但 `community` 是它们的“聚合入口” |
| `langchain` | 应用构建层 | ⚠️ 名字易混淆！<br>• 不再是“大而全”的单体包<br>• 此包主要提供：链（Chains）、代理（Agents）、记忆（Memory）的高级封装与默认实现<br>• 实际代码中，它大量 import 自 `langchain-core` 和 `langchain-community` |
| `langgraph` | 多智能体流程编排 | • 用于构建有状态的、图结构的 LLM 应用（如多 Agent 协作、循环工作流）<br>• 基于有向无环图（DAG）建模步骤间依赖关系<br>• 是 LangChain 生态中较新的高级能力 |
| `langserve` | 部署为 REST API | • 将一个 `Runnable`（如 Chain 或 Agent）快速部署为 FastAPI 服务<br>• 自动生成 OpenAPI 文档、支持流式响应<br>• 适合将 LangChain 应用产品化 |
| `langsmith` | 开发与监控平台 | • 不是开源库，而是 [LangSmith](https://smith.langchain.com/) 平台的 SDK<br>• 用于：调试 Trace、评估 Prompt 效果、监控 Token 成本、A/B 测试等<br>• 需要注册账号并配置 API Key |

## prompts

prompts提示词分层：“角色模板” → “模板类型” → “提示值” → “消息”，每一层职责单一、可替换
角色提示模板，组合ChatPromptTemplate（SystemMessagePromptTemplate系统提示词/HumanMessagePromptTemplate用户提示词/AIMessagePromptTemplate模型历史回复/MessagePlaceholder占位符动态插入历史对话）
   ↓
→ 提示模板类型（PromptTemplate文本提示模板，输出str / ChatPromptTemplate聊天消息提示模版，输出List）
   ↓ .invoke()
→ 提示值（PromptValue）
   ↓ .to_string() 或 .to_messages()
→ 最终输出：str（文本消息） 或 List[BaseMessage]（聊天消息列表）
```python
# 1. 构建角色模板（左）
system = SystemMessagePromptTemplate.from_text("你是一个翻译专家")
human = HumanMessagePromptTemplate.from_template("{text}")

# 2. 组合成 ChatPromptTemplate（中）
prompt = ChatPromptTemplate.from_messages([system, human])

# 3. 渲染为 PromptValue（中→右）
prompt_value = prompt.invoke({"text": "Hello world"})

# 4. 输出为消息列表（右）
messages = prompt_value.to_messages()  # [SystemMessage(...), HumanMessage(...)]

# 示例一： partial
chat_prompt = ChatPromptTemplate.from_messages([
	("system", "你是聊天机器人，当前时间是:{now}"),
	MessagePlaceholder("chat_history"),
	HumanMessagePromptTemplate.from_template("请讲一个关于{subject}笑话")
]).partial(new = datetime.now())// partialPrompt局部提示赋值
chat_prompt_value = chat_prompt.invoke({
	"chat_history": [
		("human": "我叫小明"),
		AIMessage("你好我是聊天机器人")
	],
	"subject": "程序员"
})



# 示例2 PipelinePromptTemplate：管道消息模板
# 
from langchain_core.prompts import PipelinePromptTemplate, PromptTemplate
# =========================================
# 步骤1: 定义各个独立的提示片段（管道节点）
# =========================================
# 片段A: 角色设定（固定内容，无变量）
role_template = """你是一位专业的电商客服助手，语气友好、专业、简洁。"""
role_prompt = PromptTemplate.from_template(role_template)

# 片段B: 商品信息上下文（变量: product_name, price）
context_template = """## 商品信息
- 商品名称: {product_name}
- 价格: {price}元
- 库存状态: {stock_status}"""
context_prompt = PromptTemplate.from_template(context_template)

# 片段C: 用户问题与历史对话（变量: user_question, chat_history）
user_template = """## 用户问题
{chat_history}
用户: {user_question}"""
user_prompt = PromptTemplate.from_template(user_template)

# 片段D: 输出格式要求（固定内容）
format_template = """## 回复要求
1. 先确认用户问题
2. 基于商品信息给出准确回答
3. 如果信息不足，礼貌告知并建议联系人工
4. 以"祝您购物愉快！"结尾"""
format_prompt = PromptTemplate.from_template(format_template)

# ==========================================
# 步骤2: 组装管道（关键！）
# ==========================================
# pipeline_prompts 是一个列表，每个元素是 (变量名, PromptTemplate) 元组
# 执行顺序从上到下，前面步骤的输出可以作为后面步骤的输入变量
pipeline = PipelinePromptTemplate(
    final_prompt=PromptTemplate.from_template("""{role}
{context}
{user_input}
{output_format}"""),
    pipeline_prompts=[
        ("role", role_prompt),           # 输出赋值给变量 "role"
        ("context", context_prompt),     # 输出赋值给变量 "context"
        ("user_input", user_prompt),     # 输出赋值给变量 "user_input"
        ("output_format", format_prompt) # 输出赋值给变量 "output_format"
    ]
)

# ==========================================
# 步骤3: 调用管道
# ==========================================
result = pipeline.invoke({
    "product_name": "无线蓝牙耳机 Pro",
    "price": 299,
    "stock_status": "有货",
    "chat_history": "用户: 这个耳机防水吗？\n客服: 支持IPX4级防泼溅。\n",
    "user_question": "那游泳的时候能戴吗？"
})

print(result.to_string())
```

## model/chatmodel/批处理/流式处理

## 非结构化的自然语言对话，转化为 结构化的、可编程的消息流

## 自定义回调处理器（Callback Handler）是实现对 LLM 应用全链路监控、日志记录、流式推送和性能分析的核心机制。继承自 BaseCallbackHandler

## 记忆模式

| 记忆类型 | 核心原理 | 优点 | 缺点 | 最佳场景 |
| :--- | :--- | :--- | :--- | :--- |
| 缓冲记忆 | 存储全部历史消息 | 零信息丢失 | 快速超出 Token 限制 | 短对话、调试 |
| 缓冲窗口记忆 | 仅保留最近 K 轮对话 | 简单可控 | 早期重要信息被丢弃 | 多轮闲聊、客服 |
| 令牌缓冲记忆 | 按 Token 数截断历史 | 精确控制成本 | 可能截断完整语义单元 | API 调用、成本敏感 |
| 摘要总结记忆 | 将历史压缩为摘要 | 保留长期语义 | 压缩有损、延迟高 | 长文档分析、会议纪要 |
| 摘要缓冲混合记忆 | 近期原文 + 远期摘要 | 兼顾精度与长度 | 实现复杂 | 长篇对话、小说创作 |
| 实体记忆 | 提取并追踪关键实体 | 精准回忆人/事/物 | 依赖 NER 质量 | CRM、人物关系追踪 |
| 向量存储库记忆 | 语义检索相关历史片段 | 无限容量、语义匹配 | 检索噪声、需外部数据库 | RAG、知识库问答 |
| 知识图谱记忆 *(补充)* | 结构化三元组存储 | 关系推理、可解释 | 构建成本高 | 复杂关系网络、医疗诊断 |

```python
"""
手写摘要缓冲混合记忆 - 完整演示你指定的8个核心要素
不依赖 langchain.memory，纯 Python 实现，便于理解底层原理
"""
import tiktoken
from typing import List, Dict, Tuple


class CustomSummaryBufferMemory:
    """
    自定义摘要缓冲混合记忆，完整实现8个核心要素：
    1. max_tokens      → 判断是否需要生成新摘要的阈值
    2. summary         → 存储摘要信息
    3. chat_histories  → 存储历史对话
    4. get_num_tokens  → 计算文本 token 数
    5. save_context    → 存储新的交流对话
    6. get_buffer_string → 将历史对话转换成字符串
    7. load_memory_variables → 加载记忆变量信息
    8. summary_text    → 将旧摘要和新对话生成新摘要
    """

    # ==================== 要素1: max_tokens ====================
    # 用于判断是否需要生成新的摘要
    # 当 chat_histories 的总 token 数超过此值时，触发摘要压缩
    def __init__(self, max_tokens: int = 200, model_name: str = "gpt-4o-mini"):
        self.max_tokens = max_tokens          # 要素1
        self.summary = ""                     # 要素2: 存储摘要的信息
        self.chat_histories: List[Dict[str, str]] = []  # 要素3: 存储历史对话
        self.encoding = tiktoken.encoding_for_model(model_name)

    # ==================== 要素4: get_num_tokens ====================
    # 计算传入文本的 token 数
    def get_num_tokens(self, text: str) -> int:
        """使用 tiktoken 精确计算 token 数量"""
        if not text:
            return 0
        return len(self.encoding.encode(text))

    # ==================== 要素6: get_buffer_string ====================
    # 将历史对话转换成字符串
    def get_buffer_string(self) -> str:
        """将 chat_histories 列表转换为格式化的对话字符串"""
        lines = []
        for msg in self.chat_histories:
            role = msg["role"]
            content = msg["content"]
            prefix = "Human" if role == "human" else "AI"
            lines.append(f"{prefix}: {content}")
        return "\n".join(lines)

    # ==================== 要素8: summary_text ====================
    # 将旧的摘要和传入的对话生成新摘要
    # ⚠️ 生产环境应调用 LLM，此处用规则模拟以演示逻辑
    def summary_text(self, old_summary: str, new_conversation: str) -> str:
        """
        将旧摘要 + 新对话 → 合并生成新摘要
        实际项目中这里应该调用 llm.invoke() 让模型做真正的摘要
        """
        # --- 模拟 LLM 摘要行为（仅用于演示） ---
        # 提取关键信息作为"伪摘要"
        sentences = new_conversation.replace("\n", " ").split("。")
        key_points = [s.strip() for s in sentences if len(s.strip()) > 5][:3]
        new_summary_snippet = "；".join(key_points)

        if old_summary:
            return f"{old_summary} | 新增: {new_summary_snippet}"
        return new_summary_snippet
        # --- 真实 LLM 调用示例（取消注释即可使用）---
        # prompt = f"""请将以下对话历史压缩为简洁摘要，保留关键事实和用户偏好。
        # 已有摘要: {old_summary or '无'}
        # 新对话:
        # {new_conversation}
        # 请输出更新后的摘要:"""
        # response = llm.invoke(prompt)
        # return response.content

    # ==================== 要素5: save_context ====================
    # 存储新的交流对话，并在超限时触发摘要
    def save_context(self, human_input: str, ai_output: str) -> None:
        """
        保存一轮对话，并检查是否需要触发摘要压缩
        这是整个记忆系统的核心调度方法
        """
        # Step 1: 追加新对话到历史记录 (要素3)
        self.chat_histories.append({"role": "human", "content": human_input})
        self.chat_histories.append({"role": "ai", "content": ai_output})

        # Step 2: 计算当前历史记录的总 token 数 (要素4)
        buffer_str = self.get_buffer_string()  # 要素6
        current_tokens = self.get_num_tokens(buffer_str)

        print(f"  📊 当前历史 token 数: {current_tokens}/{self.max_tokens}")

        # Step 3: 判断是否需要生成新摘要 (要素1)
        if current_tokens > self.max_tokens:
            print(f"  ⚡ 超过 max_tokens({self.max_tokens})，触发摘要压缩...")

            # 取出最早的一半对话进行摘要
            split_point = len(self.chat_histories) // 2
            to_summarize = self.chat_histories[:split_point]
            to_keep = self.chat_histories[split_point:]

            # 将待摘要部分转为字符串 (要素6)
            conv_to_summarize = "\n".join(
                f"{'Human' if m['role']=='human' else 'AI'}: {m['content']}"
                for m in to_summarize
            )

            # 生成新摘要 (要素8)
            self.summary = self.summary_text(self.summary, conv_to_summarize)

            # 更新历史记录，只保留近期部分
            self.chat_histories = to_keep

            new_buffer = self.get_buffer_string()
            new_tokens = self.get_num_tokens(new_buffer)
            print(f"  ✅ 摘要完成! 剩余 token: {new_tokens}, 摘要长度: {len(self.summary)}字")

    # ==================== 要素7: load_memory_variables ====================
    # 加载记忆变量信息，供 Prompt 模板使用
    def load_memory_variables(self) -> Dict[str, str]:
        """
        返回可直接注入 Prompt 的记忆变量
        通常与 ChatPromptTemplate 中的 {history} 变量配合
        """
        buffer_str = self.get_buffer_string()  # 要素6

        result = {}
        if self.summary:
            result["history"] = f"[之前的对话摘要]: {self.summary}\n\n[近期对话]:\n{buffer_str}"
        else:
            result["history"] = buffer_str

        return result


# =============================================
# 🚀 运行演示
# =============================================
if __name__ == "__main__":
    # 设置较小的 max_tokens 以便快速触发摘要
    memory = CustomSummaryBufferMemory(max_tokens=80)

    conversations = [
        ("我叫张三，在北京做后端开发", "你好张三！北京的后端开发工作一定很有趣。"),
        ("我养了一只叫豆豆的柯基犬", "柯基很可爱！豆豆这个名字也很萌。"),
        ("最近在学习 LangChain 的记忆模块", "LangChain 的记忆模块是构建有状态应用的关键。"),
        ("你觉得哪种记忆类型最实用？", "摘要缓冲混合记忆在大多数生产场景中是最平衡的选择。"),
        ("为什么不是向量记忆？", "向量记忆适合海量知识检索，但普通多轮对话用摘要缓冲更轻量高效。"),
    ]

    for i, (human, ai) in enumerate(conversations, 1):
        print(f"\n{'='*60}")
        print(f"🔄 第 {i} 轮对话")
        print(f"  Human: {human}")
        print(f"  AI: {ai}")

        # 要素5: 保存上下文
        memory.save_context(human, ai)

        # 要素7: 加载记忆变量查看当前状态
        mem_vars = memory.load_memory_variables()
        print(f"\n  📝 当前记忆内容预览:")
        preview = mem_vars["history"][:200]
        print(f"     {preview}{'...' if len(mem_vars['history'])>200 else ''}")

    # 最终状态汇总
    print(f"\n{'='*60}")
    print(f"📋 最终状态:")
    print(f"   摘要内容: {memory.summary}")
    print(f"   剩余对话轮数: {len(memory.chat_histories)//2}")
    print(f"   历史 token 数: {memory.get_num_tokens(memory.get_buffer_string())}")
```

1. 继承ABC就是抽象类
2. BaseChatMemory input_kye, output_key
