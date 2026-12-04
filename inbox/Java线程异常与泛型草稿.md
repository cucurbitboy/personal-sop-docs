进程和线程
Java 开启线程的方式
线程相关方法
线程安全和同步
线程池介绍
自定义线程池
lock锁


异常
java.lang.Throwable
Error + Exception（编译异常继承于）
			RuntimeException（运行异常，常用） + ...
			...
列出常见异常
int[] arr = {11, 22, 33};
System.out.println(arr[0]);
System.out.println(arr[1]);
System.out.println(arr[2]);
// System.out.println(arr[3]); // ArrayIndexOut0fBoundsException 数组索引越界异常
String name = null;
// System.out.println(name.length()); // NullPointerException 空指针异常
// System.out.println(10 / 0); // ArithmeticException 数学操作异常
Object o = "张麻子";
// Integer i = (Integer) o; // ClassCastException 类型转换异常
String s = "23a";
int it = Integer.value0f(s); // NumberFormatException 数字转换化异常
System.out.println(it)

1. 异常两种处理方案，比如编译时的可以往外抛到JVM虚拟机，一种是捕获（catch(e){e.printStackTrace()}打印出来 ），给出示例
2. 自定义异常
3. throw 方法内部使用，创建异常并在使用处抛出； throws 方法上使用，抛出方法内部异常给调用者

泛型
非静态方法：类的泛型创建对象时确认
public class Person<T> {
	静态方法泛型：调用方法传入实际参数时确认。独立声明泛型不能跟着类泛型
	public static<E> void personA(E[] arr){
		List<E>
	}
	public static void main(String[] args){
		// int[] arr = {1,2,3} 错误
		// integer[] arr = {1,2,3} 正确, 泛型只能接受引用类型，故使用包装类
		personA(arr)
	}
}

接口泛型在实现类中确认类型
interface Inter<E> {
	void show(E e)
}
class InterImpl implements Inter<String>{
	@Override
	public void show(String s){

	}
}
实现类也无法确定泛型类型时，结构跟实现类，实现类跟对象创建时确认
class InterImpl<E> implements Inter<E>{
	@Override
	public void show(E s){

	}
}

泛型通配符
?
? extends E
? super E

1. Stream
集合获取stream流对象
	单列集合直接用Ccollection接口中默认方法，双列集合采用map.entySet().stream()
数组获取stream流对象
	Arrays.stream()
零散数据获取stream流对象
	stream.of

2. Stream 流常用中间方法 （流的操作不会修改数据源）
.filter, .limit, .skip, .distinct, .concat, .map等
3. Stream 终结方法(没有返回值)
.foreach, .count()//返回的是基本类型没法继续执行所以算终结方法

收集单列集合 stream().filter().collect(Collectors.toList())
收集双列集合 stream().filter().collect(Collectors.topMap(new Function<>{}, new Function<>{}))
2. :: 语法糖
// Lambda写法：
list.forEach(s -> System.out.println(s));
// 双冒号写法：
list.forEach(System.out::println);

2. IO流，字节流（万能流，常用纯文本， inputStream/outputStream抽象类， FileInputStream/FileOutputStream 抽象子类），字符流（纯文本,Reader/writer抽象类, FileReader/FileWriter抽象类的子类）
3. Properties集合，
void load(InputStream inStream)
从输入字节流读取属性列表（键和元素对)
void load(Reader reader)
从输入字符流读取属性列表（键和元素对)
将此属性列表(键和元素对)写入此Properties表中，以
适合于使用load(InputStream)方法的格式写入输出字节
流
void store(OutputStream out, String comments)
void store(Writer writer, String comments)
将此属性列表(键和元素对)写入此Properties表中，以
适合使用load(Reader)方法的格式写入输出字符流
5. HuTool工具，很多静态方法，列出常用及示例
