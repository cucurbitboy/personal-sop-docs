---
firstRecorded: 2026-02-12
---

# MySQL TypeORM 快速入门指南

## 核心概念

在 TypeORM 中，对数据库的操作主要通过 `EntityManager` 和 `Repository` 进行：

*   **EntityManager**: 管理所有 Entity 的增删改查。
*   **Repository**: 针对单个 Entity 的操作封装，方法与 EntityManager 类似。

## 常用方法示例

以下示例假设我们有一个 `User` 实体：

```typescript
@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ default: true })
  isActive: boolean;
}
```

### 1. 新增 (Create) / 保存 (Save)

`save` 方法既可以用于新增，也可以用于更新（如果传入了 id）。

```typescript
// 方式一：EntityManager
await entityManager.save(User, {
  firstName: "Timber",
  lastName: "Saw",
});

// 方式二：Repository (推荐)
const user = new User();
user.firstName = "Timber";
user.lastName = "Saw";
await userRepository.save(user);

// 批量插入
await userRepository.save([
  { firstName: "Timber", lastName: "Saw" },
  { firstName: "Phantom", lastName: "Assassin" }
]);
```

### 2. 插入 (Insert)

`insert` 直接执行 `INSERT` 语句，比 `save` 更高效（不会先查询），但不触发 Listeners/Subscribers。

```typescript
await userRepository.insert({
  firstName: "Timber",
  lastName: "Saw",
  isActive: true
});
```

### 3. 更新 (Update)

#### 使用 `save` (会先 SELECT 检查是否存在)

```typescript
const user = await userRepository.findOneBy({ id: 1 });
user.firstName = "Updated Name";
await userRepository.save(user);
```

#### 使用 `update` (直接执行 UPDATE 语句)

```typescript
// 将 id 为 1 的用户名字修改为 "Rogue"
await userRepository.update(1, { firstName: "Rogue" });

// 将所有 lastName 为 "Saw" 的用户 isActive 设为 false
await userRepository.update({ lastName: "Saw" }, { isActive: false });
```

### 4. 删除 (Delete / Remove)

#### 使用 `delete` (通过 id 或条件删除，直接执行 DELETE 语句)

```typescript
// 删除 id 为 1 的记录
await userRepository.delete(1);

// 删除 lastName 为 "Saw" 的记录
await userRepository.delete({ lastName: "Saw" });
```

#### 使用 `remove` (通过实体对象删除，会触发 hooks)

```typescript
const user = await userRepository.findOneBy({ id: 1 });
await userRepository.remove(user);
```

### 5. 查询 (Find)

#### `find`: 查找多条

```typescript
const users = await userRepository.find({
  where: {
    isActive: true,
  },
  order: {
    id: "DESC",
  },
  take: 10, // Limit
  skip: 0,  // Offset
});
```

#### `findBy`: 简便查询

```typescript
const users = await userRepository.findBy({
  firstName: "Timber",
  isActive: true,
});
```

#### `findOne`: 查找单条

```typescript
const user = await userRepository.findOne({
  where: { id: 1 },
});
```

#### `findOneBy`: 简便查找单条

```typescript
const user = await userRepository.findOneBy({ id: 1 });
```

#### `findOneOrFail`: 找不到抛异常

```typescript
try {
  const user = await userRepository.findOneOrFail({ where: { id: 999 } });
} catch (error) {
  console.log("User not found"); // EntityNotFoundError
}
```

#### `findAndCount`: 分页常用

```typescript
const [users, total] = await userRepository.findAndCount({
  where: { isActive: true },
  skip: 0,
  take: 10,
});
console.log("Total users:", total);
```

### 6. QueryBuilder (复杂查询)

用于构建复杂的 SQL，如 JOIN、子查询等。

```typescript
const users = await userRepository.createQueryBuilder("user")
  .where("user.isActive = :isActive", { isActive: true })
  .andWhere("user.firstName = :name", { name: "Timber" })
  .orderBy("user.id", "DESC")
  .skip(5)
  .take(10)
  .getMany();
```

### 7. 原生 SQL (Query)

```typescript
const rawData = await userRepository.query("SELECT * FROM user WHERE id = ?", [1]);
```

### 8. 事务 (Transaction)

```typescript
await dataSource.manager.transaction(async (transactionalEntityManager) => {
  await transactionalEntityManager.save(users[0]);
  await transactionalEntityManager.save(users[1]);
  // 如果抛出错误，这里的所有操作都会回滚
});
```

### 9. 外键关联 (Foreign Key)

在 TypeORM 中，通过 `@OneToOne`, `@OneToMany`, `@ManyToOne`, `@ManyToMany` 装饰器定义外键关系。

#### 示例：一对一关联 (User <-> IdCard)

对应 SQL：
```sql
ALTER TABLE id_card 
ADD CONSTRAINT fk_id_card_users 
FOREIGN KEY (user_id) 
REFERENCES users(id) 
ON DELETE CASCADE;
```

TypeORM 定义：

```typescript
// 1. 定义 User 实体
@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}

// 2. 定义 IdCard 实体，并设置外键
@Entity()
export class IdCard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  cardNo: string;

  // 定义多对一或一对一关系，这里假设一个身份证只属于一个用户
  @OneToOne(() => User, { 
    onDelete: 'CASCADE', // 对应 SQL 中的 ON DELETE CASCADE
    cascade: true        // 允许级联保存
  })
  @JoinColumn({ name: 'user_id' }) // 指定外键列名为 user_id
  user: User;
}
```

#### 使用关联查询

```typescript
const idCardRepository = dataSource.getRepository(IdCard);

// 查找身份证同时加载用户信息 (LEFT JOIN)
const idCard = await idCardRepository.findOne({
  where: { id: 1 },
  relations: {
    user: true, // 加载 user 关联
  },
});

console.log(idCard.user.name);

// -- 小技巧：在 PostgreSQL 中，如果表名是保留字（如 user），必须用双引号 "user"；在 MySQL 中可用反引号 `user`
ALTER TABLE id_card             -- 改变表
ADD CONSTRAINT fk_id_card_users -- 给外键起个有意义的名字（如 fk_子表_父表）
FOREIGN KEY (user_id)          -- 子表外键列
REFERENCES "user"(id)         -- 父表主键
ON DELETE CASCADE             -- 或 SET NULL / RESTRICT。	当父表（user）记录被删除时，自动删除子表（id_card）相关记录
ON UPDATE CASCADE;            -- 通常可省略（主键一般不更新）
```
