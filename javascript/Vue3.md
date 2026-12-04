---
firstRecorded: 2026-11-23
---

# Vue 3 学习资源

- defineComponent的props类型：如果接口里有可选属性，模板里用的时候会报错。最后改成用PropType显式声明，或者直接用withDefaults
```js
// ❌ 有问题的写法
interface Props { msg?: string }
const props = defineProps<Props>()
// 模板中 {{ msg }} → 报错, TS 的 ? 属性 → T | undefined，但 Vue 模板期望确定类型

// ✅ 推荐写法
interface Props { msg?: string }
const props = withDefaults(defineProps<Props>(), { msg: '' })
// 模板中 {{ msg }} → 安全
// ✅ 推荐写法
import { PropType } from 'vue';
const props = defineProps({
  msg: { type: string, default: '' } // 可选属性用 default
})
```

- ref的泛型推导：`ref(null)` 默认推导成 `Ref<null>`，如果后面赋值对象会报错。必须显式写 `ref<User | null>(null)`

```js
interface User {
  name: string;
  age: number;
}

// 显式声明泛型：User | null
const user = ref<User | null>(null);
const user2 = ref(null);
user2.value = { name: 'Alice', age: 30 };// ❌ TS 的类型推断发生在编译时，不跟踪运行时赋值流，除非ref<any>(null)

// 现在可以安全赋值
user.value = { name: 'Alice', age: 30 }; // ✅ OK
user.value = null; // ✅ OK
```
