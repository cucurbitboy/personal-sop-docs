---
firstRecorded: 2026-02-12
---

# SQL语法知识点整理（基于 PostgreSQL）

> 本文基于 `database_schema.sql` 中的实际用法，围绕 PostgreSQL 常见 DDL/DML、约束、索引、JSONB、触发器等语法进行速查与示例总结。

## 专题学习入口

- [索引专题](索引专题.md)
- [触发器专题](触发器专题.md)
- [约束与外键专题](约束与外键专题.md)
- [JSONB 专题](JSONB专题.md)

## 表定义（CREATE TABLE）

- 使用 `CREATE TABLE` 定义表结构，包含列类型与约束。
- 常用约束：`PRIMARY KEY`、`UNIQUE`、`NOT NULL`、`DEFAULT`、`CHECK`。
- 自增主键：`SERIAL`（32 位）/ `BIGSERIAL`（64 位），自动生成递增序列。
- 外键引用：`REFERENCES table(column)`，配合 `ON DELETE CASCADE/SET NULL` 保证引用完整性。

```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','banned')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_year INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);
```

## 索引（CREATE INDEX）

- 单列索引与组合索引：`CREATE INDEX idx_name ON table(col1[, col2]);`
- 可指定排序方向：`created_at DESC`。
- 为高频查询条件创建索引以优化读性能。

```sql
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_score_distributions_province_year ON score_distributions(province_id, exam_year);
```

## 唯一性（UNIQUE）

- 列级唯一：在列定义处添加 `UNIQUE`。
- 组合唯一：在表级约束处定义多个列唯一。

```sql
-- 列级唯一
code VARCHAR(20) UNIQUE NOT NULL;

-- 组合唯一（表级）
UNIQUE (province_id, batch_type_id, exam_year, subject_type);
```

## 值域校验（CHECK）

- 使用 `CHECK (expr)` 对列取值进行约束，常与枚举值域搭配。

```sql
status VARCHAR(20) CHECK (status IN ('draft','submitted','confirmed'));
subject_type VARCHAR(20) CHECK (subject_type IN ('physics','history','comprehensive'));
```

## 默认值（DEFAULT）与时间

- 通过 `DEFAULT` 设置默认值。
- 记录时间戳：`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`。

```sql
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
```

## 数据类型速查

- 数值：`INTEGER`、`BIGINT`、`DECIMAL(p,s)`。
- 字符：`VARCHAR(n)`、`TEXT`。
- 布尔：`BOOLEAN`。
- 时间：`TIMESTAMP`。
- JSON：`JSONB`（二进制 JSON，支持索引与高效查询）。

```sql
features JSONB;                 -- JSONB 字段
'[...]'::jsonb                  -- 通过 ::jsonb 进行类型转换
DECIMAL(10,2)                   -- 定点小数（10 位总长度，2 位小数）
```

## 外键与删除策略（REFERENCES ... ON DELETE ...）

- `ON DELETE CASCADE`：删除父表记录时自动删除子表的相关记录。
- `ON DELETE SET NULL`：删除父表记录时将子表外键置为 NULL（子表外键需允许为 NULL）。

```sql
-- 级联删除示例
user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE;

-- 置空示例
user_id BIGINT REFERENCES users(id) ON DELETE SET NULL;
```

## 触发器与函数（TRIGGER / plpgsql）

- 使用 `plpgsql` 定义触发器函数，更新通用审计字段。
- 在 `BEFORE UPDATE` 时自动刷新 `updated_at`。

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## 插入数据（INSERT）

- 多行插入：`INSERT INTO ... VALUES (...), (...);`
- 插入 JSONB：字符串字面量通过 `::jsonb` 转换。

```sql
INSERT INTO membership_plans (
  plan_code, plan_name, plan_type, duration_days, price, original_price, description, features, sort_order
) VALUES
('free','免费版','free',0,0.00,0.00,'基础功能免费使用','["基础推荐","查看大学信息","查看专业信息"]'::jsonb,1),
('basic','基础版','basic',30,99.00,149.00,'基础会员功能','["AI智能推荐","志愿表管理","专业分析"]'::jsonb,2);
```

## 常见建模模式

- 审计字段：统一包含 `created_at`、`updated_at` 并结合触发器维护。
- 软删除/状态流转：通过 `status` + `CHECK` 控制有效状态，并对状态加索引优化筛选。
- 组合唯一键：防止重复数据（如同一院校计划在某年、某科类的唯一性）。

## 注释与风格

- 单行注释使用 `--`。
- PostgreSQL 标准列注释写法：

```sql
COMMENT ON COLUMN universities.description IS '院校简介';
```

> 说明：部分方言支持在列定义中直接写 `COMMENT '...'`，标准 PostgreSQL 使用 `COMMENT ON` 语句。

## 索引命名与规范建议

- 索引命名：`idx_<表名>_<列名>`，组合索引可使用多个列名。
- 合理为外键、状态、时间等高频筛选列建立索引，提高查询性能。

---

### 速查清单

- 表结构：`CREATE TABLE` + 列定义 + 约束（PK/UNIQUE/NOT NULL/DEFAULT/CHECK）。
- 自增键：`SERIAL`/`BIGSERIAL`。
- 外键：`REFERENCES` + `ON DELETE` 策略。
- 索引：`CREATE INDEX`（单列、组合、排序）。
- JSONB：列类型与 `::jsonb` 转换。
- 时间戳：`CURRENT_TIMESTAMP` 与触发器统一更新。
- 插入：多行 `INSERT`，含 JSONB。

> 有了以上知识点，基本可以读懂并维护脚本中的各类表与约束设计，以及为查询场景添加合适的索引与默认值。
