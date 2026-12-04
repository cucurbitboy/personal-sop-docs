---
firstRecorded: 2026-02-12
---

# MongoDB 常用 API 整理

docker run -d \
  --name mongodb_db \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=mongoadmin \
  -e MONGO_INITDB_ROOT_PASSWORD=12345 \
  -v ~/mongodb/data:/data/db \
  mongo:7.0

## 连接字符串格式: mongodb://mongoadmin:12345@localhost:27017

在宿主机中执行 docker exec -it mongodb_db mongosh -u mongoadmin -p 12345 --authenticationDatabase admin
容器里直接执行 mongosh -u mongoadmin -p 12345 --authenticationDatabase admin

## 1. 数据库操作 (Database)

```javascript
// 显示所有数据库
show dbs; 
show databases; 

// 切换或者创建数据库 (如果不存在则创建，写入数据后才会真正显示)
use hello-mongo; 

// 查看当前正在使用的数据库
db; 

// 删除当前数据库
db.dropDatabase(); 
```

## 2. 集合操作 (Collection)

```javascript
// 创建集合
db.createCollection('aaa'); 

// 删除集合 (xxx 为集合名称)
db.xxx.drop(); 
```

## 3. 文档操作 (Document) - 增删改查 (CRUD)

### 3.1 插入 (Create)

```javascript
// 插入单个文档
db.xxx.insertOne({ name: 'guang', age: 20, phone: '13222222222'});

// 插入多个文档
db.xxx.insertMany([
  { name: 'dong', age: 21}, 
  { name: 'xxx', hobbies: ['writing']}
]); 
```

### 3.2 查询 (Read)

```javascript
// 条件查询
db.xxx.find({age: 20}); 

// 查询单个文档
db.xxx.findOne({ age: 20}); 

// 查询所有文档 (用户原文备注: 查询所有 collection，实际应为查询集合中所有文档)
db.xxx.find(); 
// 如果只看第一条
db.xxx.findOne();

// 使用 $in 查询多个值
db.xxx.find({ age: { $in: [20, 21]}}); 

// 使用 $and 指定多个条件同时成立 (支持正则)
db.xxx.find({ $and: [{age: { $gte: 20 }}, { name: /dong\d/}]}); 

// 使用 $or 表示或者
db.xxx.find({ $or: [{age: { $gt: 20 }}, { name: /dong*/}]}); 

// 统计数量 (count 已废弃，推荐 countDocuments)
db.xxx.count({ name: /guang/});
// db.xxx.countDocuments({ name: /guang/});

// 排序 (1: 升序, -1: 降序)
db.xxx.find().sort({ age: -1, name: 1});
```

### 3.3 分页

```javascript
// 使用 skip + limit 实现分页
// skip(1): 跳过前1个
// limit(2): 限制返回2个
db.xxx.find().skip(1).limit(2); 
```

### 3.4 更新 (Update)

```javascript
// updateOne、updateMany 更新
// $set: 设置字段值
// $currentDate: 设置字段为当前时间
db.xxx.updateOne(
  { name: 'guang'}, 
  { $set: {age: 30}, $currentDate: { aaa: true } }
); 

// 整体替换文档 (注意：这会替换整个文档内容，除了 _id)
db.xxx.replaceOne({name: 'guang'}, { age: 30}); 
```

### 3.5 删除 (Delete)

```javascript
// deleteOne、deleteMany 删除
db.xxx.deleteMany({ age: { $gt: 20 }}); 
```
