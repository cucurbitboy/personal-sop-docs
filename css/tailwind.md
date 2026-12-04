---
firstRecorded: 2026-03-04
---

# Tailwind CSS 与样式组织

Tailwind 的核心哲学是：不复用 class，复用样式

## BEM 命名模式

```css
.block__element--modifier {
  /* 样式规则 */
}

.card {}
.card__header {}
.card__header--active {}
.card__body {}
.card__footer {}
.card__footer__button {}
.card__footer__button--disabled {}

```

## 案例

```jsx
// ❌示范
// 直接把所有类名堆在组件里
function BadButton() {
  return (
    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
      提交
    </button>
  );
}
// ✅示范
// 1. 先封装基础组件
function Button({ 
  children, 
  variant = 'primary',
  size = 'medium',
  fullWidth = false 
}) {
  const baseClasses = "font-bold rounded transition-colors";
  
  const variants = {
    primary: "bg-blue-500 hover:bg-blue-700 text-white",
    secondary: "bg-gray-200 hover:bg-gray-300 text-gray-800",
    danger: "bg-red-500 hover:bg-red-700 text-white"
  };
  
  const sizes = {
    small: "py-1 px-3 text-sm",
    medium: "py-2 px-4",
    large: "py-3 px-6 text-lg"
  };
  
  const widthClass = fullWidth ? "w-full" : "";
  
  return (
    <button className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${widthClass}`}>
      {children}
    </button>
  );
}

// 2. 使用 cva 库管理变体（更优雅）
import { cva } from 'class-variance-authority';

const buttonVariants = cva(
  "font-bold rounded transition-colors", // 基础样式
  {
    variants: {
      variant: {
        primary: "bg-blue-500 hover:bg-blue-700 text-white",
        secondary: "bg-gray-200 hover:bg-gray-300 text-gray-800",
      },
      size: {
        small: "py-1 px-3 text-sm",
        medium: "py-2 px-4",
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "medium"
    }
  }
);

// 3. 实际使用
function GoodButton() {
  return (
    <Button variant="primary" size="large">
      提交
    </Button>
  );
}

```

### 建议

1. 不要直接在JSX里堆类名：这是所有屎山的源头！一定一定要封装成组件
2. 配置好自己的设计系统：别用默认配置，根据项目需求配一套自己的tailwind.config.js

    ```js

    ```

3. 善用 @apply：重复出现的样式组合，用@apply提取（即将tailwind样式提取到自定义类名中，当然对于这种可以直接写一个全局通用类名使用，效果是一样的）

    ```css
    /* 在CSS文件中 */
    .btn-primary {
        @apply bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded;
        transition: all 0.15s ease-in-out;
    }
    ```

4. 结合现代工具链：clsx处理条件类名，tailwind-merge解决类名冲突

    ```jsx
    // clsx 用来按照条件拼接 class，避免手写 if/else 或三元表达式到处散落
    import clsx from 'clsx';
    // 根据 isPrimary / disabled 动态拼接类名
    const className = clsx(
    'px-4 py-2 rounded',
    isPrimary && 'bg-blue-600 text-white',
    disabled ? 'cursor-not-allowed opacity-60' : 'hover:bg-blue-700'
    );

    // 检测并移除同类冲突的 Tailwind 工具类，保留最后一项
    import { twMerge } from 'tailwind-merge';

    twMerge('px-2 px-4');                 // 'px-4'（水平内边距冲突，后者生效）
    twMerge('text-sm text-lg');           // 'text-lg'
    twMerge('bg-red-500 bg-blue-500');    // 'bg-blue-500'
    twMerge('hover:bg-red-500 hover:bg-blue-500'); // 'hover:bg-blue-500'
    ```

5. 定期重构：发现重复的样式组合就抽象，别懒！

## 常用类

```css
/* 布局类 */
.flex { display: flex; }
.grid { display: grid; }
.justify-end { justify-content: flex-end; }

/* 间距类 */
.p-4 { padding: 1rem; }
.mt-2 { margin-top: 0.5rem; }
.mx-auto { margin-left: auto; margin-right: auto; }

/* 字体类 */
.text-lg { font-size: 1.125rem; }
.font-semibold { font-weight: 600; }

/* 颜色类 */
.text-gray-700 { color: #4a5568; }
.bg-blue-500 { background-color: #4299e1; }

/* 边框类 */
.rounded-md { border-radius: 0.375rem; }
.border { border-width: 1px; }

/* 尺寸与定位 */
.w-full { width: 100%; }
.h-screen { height: 100vh; }
.max-w-4xl { max-width: 56rem; }
.absolute { position: absolute; }
.top-0 { top: 0; }
.left-1/2 { left: 50%; }
.translate-x-1/2 { transform: translateX(50%); }

/* 阴影与透明度 */
.shadow-lg { box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
.opacity-75 { opacity: 0.75; }

/* 过渡与动画 */
.transition-all { transition: all 0.15s ease-in-out; }
.duration-300 { transition-duration: 300ms; }
.animate-spin { animation: spin 1s linear infinite; }

/* 溢出与换行 */
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.break-words { word-wrap: break-word; }

/* 交互状态 */
.cursor-pointer { cursor: pointer; }
.select-none { user-select: none; }

/* Z-index */
.z-10 { z-index: 10; }
.z-50 { z-index: 50; }

```
