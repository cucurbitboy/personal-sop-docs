# python实战笔记

## 项目启动相关

1. python：官方推荐使用始终用 python -m pip安装依赖
2. 实际我们拉了项目需要建立使用虚拟环境 (Virtual Environment)，类似node_modules避免全局版本冲突，具体如下：

```bash
git clone https://github.com/user/demo.git
cd demo
python3 -m venv venv        # 创建虚拟环境（推荐）
source venv/bin/activate    # 激活虚拟环境（Linux/macOS）
python3 -m pip install -r requirements.txt  # 安装依赖(这些依赖只会安装到项目下的venv中)
# 下载时可以使用国内清华镜像加速：python3 -m pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple/

# 1. 当第二次进入项目目录直接执行python3 main.py 时，需要先激活虚拟环境, 才能运行项目
source venv/bin/activate
# 2. 可以直接在虚拟环境启动项目，指定目录即可
./venv/bin/python3 main.py
# 3. 或者新建一个启动脚本，指定虚拟环境路径 chmod +x /Users/qinchuan/Documents/person/agent/AI-Course-Generator/backend/start.sh
#!/bin/bash
source venv/bin/activate
python3 main.py

# 3.1 pip freeze查看安装的依赖
# pip freeze > requirements.txt # 将开发环境用到的依赖导出到requirements.txt文件中
# 3.2 在新机器上
# python -m venv .venv
# source .venv/bin/activate
# pip install -r requirements.txt

#每次执行脚本 ./start.sh
# 4. 退出虚拟环境
deactivate
# 沙箱运行
# trae-sandbox 'python3 /Users/qinchuan/Documents/person/agent/AI-Course-Generator/backend/test_workflow_parser.py'

```

1. 本地多版本python管理：pyenv

```bash
# 查看可安装的稳定版本 
pyenv install --list | grep -E "^\s*3\.[0-9]+\.[0-9]+$"
# 查看pyenv安装了哪些python版本 
pyenv versions
# 安装最新稳定版（推荐）
pyenv install 3.13.1
# 安装完后设置为全局默认版本
pyenv global 3.13.1
# 验证是否设置成功
python --version
# 输出：Python 3.13.1
pyenv versions # 列出本地安装的所有版本
```

### pydantic定义模型DTO/VO

```python
from typing import List, Optional, Any
from pydantic import BaseModel, Field, field_validator
class GenerateOutlineRequest(BaseModel):
    """生成课程大纲请求"""
    textbook_content: str = Field(..., description="课本文本内容") # ... 表示必填字段是一个Ellipsis对象, description 表示字段描述用于swagger文档
    grade_level: Optional[str] = Field(None, description="年级（如：三年级）") # None 表示可选字段，可以为空
    subject: Optional[str] = Field(None, description="学科（如：语文）") # optional 表示可选字段，可以为空
    module_count: Optional[int] = Field(4, description="期望的模块数量，默认4个")

    # default_factory（动态工厂函数）：每次创建实例时都会调用，返回新的列表
    # 在 Pydantic（以及 Python 的 dataclasses）中，只要字段类型是 List 、 Dict 或 Set ，永远使用 default_factory ，不要直接赋空值
    # 所有 BadModule 的实例会共用同一个列表！
    tags: List[str] = [] # 错误写法
    # 每次都会调用 list() 生成新列表
    tags: List[str] = Field(default_factory=list) # 正确写法

    # === 新增：验证器 ===
    @field_validator('module_count') # 验证器装饰器，用于对字段进行验证
    @classmethod # 类方法，将函数转换为类，这里用于访问类属性module_count， # cls相当于this
    def validate_module_count(cls, v: Optional[int]) -> Optional[int]:
        if v is not None and (v < 1 or v > 20):
            raise ValueError('模块数量必须在 1 到 20 之间')
        return v
# def定义函数，小括号定义data为字典key字符串，任意类型，-> 相当于箭头函数定义返回值为可选的字符串
# def fun(data: Dict[str, Any]) -> Optional[str]:
#     return data.get("name")  # 可能返回 None

```

1. 类型注解（Type Hints）typing包：提供了一些类型提示的工具，如List、Optional、Any等。常用如下，和nestjs对比：

| Python (`typing`)      | TypeScript 等效                     | 说明               | 使用场景       |
| ---------------------- | ----------------------------------- | ------------------ | -------------- |
| `Optional[T]`          | `T \| null`                         | 可为空的类型       | DTO 字段可选   |
| `Union[A, B]`          | `A \| B`                            | 联合类型           | 多种输入格式   |
| `List[T]`              | `T[]`                               | 列表（数组）       | 返回用户列表   |
| `Dict[K, V]`           | `{ [key: K]: V }`或者`Record<K, V>` | 字典（对象）       | 配置项、Map    |
| `Tuple[T1, T2]`        | `[T1, T2]`                          | 元组（固定长度）   | 坐标 `(x, y)`  |
| `Callable[[Arg], Ret]` | `(arg: Arg) => Ret`                 | 函数类型           | 回调、高阶函数 |
| `Any`                  | `any`                               | 任意类型（慎用！） | 临时兼容       |
| `Literal["a", "b"]`    | `"a" \| "b"`                        | 字面量类型         | 枚举常量       |
| `Generic[T]`           | `class Box<T>`                      | 泛型类             | 自定义容器     |
| `TypeVar`              | `T extends ...`                     | 泛型约束           | 高级泛型       |

1. pydantic包：提供了数据验证和转换的功能，类似nestjs的DTO/VO。常用如下：

| Python (`pydantic`) | TypeScript 等效                                      | 说明       | 使用场景                     |
| ------------------- | ---------------------------------------------------- | ---------- | ---------------------------- |
| `BaseModel`         | `class DTO {}`                                       | 基础模型类 | 定义数据结构                 |
| `Field`             | `@Field() prop: Type`                                | 字段装饰器 | 定义字段属性                 |
| `field_validator`   | `@Validator() validateProp(prop: Type): Type`        | 字段验证器 | 自定义验证逻辑               |
| `model_validator`   | `@ModelValidator() validateModel(model: Self): Self` | 模型验证器 | 跨字段验证                   |
| `Config`            | `class Config {}`                                    | 配置类     | 自定义行为（如：JSON序列化） |

#### 常见的print打印

```python
print(f"参数: {json.dumps(parameters, ensure_ascii=False)[:200]}...")
# 1. f 为格式化字符串可以在{}中插入变量，ensure_ascii=False 表示不转义非ASCII字符直接中文打印，[:200] 表示截取前200个字符。常用于长日志打印
# 2.  r (Raw)防止转义字符，常用于写正则表达式 或 Windows 文件路径 。特点： 在这个字符串里，反斜杠 \ 只是一个普通的字符，不再是转义符。
# ✅ r-string：所见即所得
path = r"C:\new_folder\test.txt"
regex = r"\d{3}-\d{4}"
```

### 实战技巧

````python
# 1. result[key]直接取字典会有不存在key的情况，会报错。可以用get方法，或者先判断key是否存在。
result.get("name", "默认值")  # 如果不存在name，返回默认值"默认值"
if "name" in result:
    name = result["name"]
else:
    name = "默认值"

# 2. 类型检查 isinstance()
if isinstance(x, int):
    print("x 是整数")

# x如果是字符串，尝试解析为JSON，否则直接赋值
if isinstance(result, str):
    try:
        json.loads(result)
    except json.JSONDecodeError:
        print("result 不是有效的 JSON 字符串")
        return { "content": result }
return

# 3. python没有 && || 运算符，用 and or 替代。要习惯用括号括起来，否则会报错。
if (x > 0) and (y < 10) or (x < 0) and (y > -10):
    print("x 大于 0 且 y 小于 10")

# 4. FastAPI 和 HTTPException 是最核心、最常用的工具，所以作者把它们直接暴露在 顶层入口 ( fastapi/__init__.py ) 里了。
# - CORSMiddleware 是一个 中间件 。FastAPI 有很多中间件（比如 GZip、HTTPSRedirect 等），它们被归类整理在 middleware 这个子文件夹里。
# - 如果不分开引用，而是全部塞在顶层，FastAPI 的启动速度会变慢，内存占用会变大(按需加载)
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
````

### debugger方式

```python
# 1. 旧版本写法
import pdb
pdb.set_trace()
# 2. 新版本Python 3.7+ 推荐写法
breakpoint()  # Python 3.7+ 推荐写法
# 3. 也可以在代码中直接设置断点，例如：
import pdb; pdb.set_trace()
# 4. 启动FastAPI时，添加 --debug 参数，即可开启调试模式。
# 例如：uvicorn main:app --host 0.0.0.0 --port 8000 --debug

```
