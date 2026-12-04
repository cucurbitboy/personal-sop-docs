---
firstRecorded: 2026-02-12
---

# JSONB 专题（PostgreSQL 深度）

## 项目中的 JSONB 使用

- 会员功能：`membership_plans.features`（列定义 `/Users/qinchuan/Documents/person/nestjs/nestjs-cli-project/database_schema.sql:373-374`，插入示例 `/Users/qinchuan/Documents/person/nestjs/nestjs-cli-project/database_schema.sql:687-691`）
- 志愿表专业列表：`volunteer_form_items.selected_majors`（`/Users/qinchuan/Documents/person/nestjs/nestjs-cli-project/database_schema.sql:318`）
- 反馈图片：`feedbacks.images`（`/Users/qinchuan/Documents/person/nestjs/nestjs-cli-project/database_schema.sql:576`）

```sql
-- 插入 JSONB 使用 ::jsonb 类型转换
INSERT INTO membership_plans (..., features, ...)
VALUES ('basic', ..., '["AI智能推荐","志愿表管理"]'::jsonb, ...);
```

## 常用操作符与函数

- 包含：`@>`（左包含右）
- 键存在：`?`、`?|`、`?&`
- 访问：`->`（JSON），`->>`（文本），`#>`（路径），`#>>`（文本路径）

```sql
-- 是否包含某功能
SELECT * FROM membership_plans WHERE features @> '["AI智能推荐"]'::jsonb;

-- 访问数组元素与对象键
SELECT features->0, features->>0 FROM membership_plans;
```

## 索引与性能

- 为包含/键存在类查询建立 GIN 索引：

```sql
CREATE INDEX idx_membership_features_gin ON membership_plans USING gin (features);
-- 路径优化（更小但功能有限）
CREATE INDEX idx_membership_features_path ON membership_plans USING gin (features jsonb_path_ops);
```

- 查询匹配：确保使用与 GIN 索引匹配的操作符（如 `@>`、`?`）。

## 建模建议

- 将稳定结构化字段拆为表/列；将灵活、枚举扩展等放入 JSONB。
- 对频繁查询的 JSON 键设计冗余列或表达式索引以优化性能。

---

### 检查清单

- 明确 JSONB 使用场景与查询类型
- 为包含/键存在建立 GIN 索引
- 评估是否需要冗余列或表达式索引
