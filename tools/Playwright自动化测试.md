---
firstRecorded: 2026-11-23
---

# Playwright 自动化测试

## 快速开始

### 1. 安装依赖

```bash
pnpm install
npx playwright install chromium
```

### 2. 配置认证 Token

**重要：** 测试需要有效的登录 token 才能运行。

#### 获取 Token 的步骤：

1. 在浏览器中访问 `http://localhost:9527` 并登录
2. 打开开发者工具（F12）
3. 进入 `Application` -> `Local Storage` -> `http://localhost:9527`
4. 找到 `d866f343847248f699174757fcc48bbf` 这个 key
5. 复制它的值

#### 配置方式 1：环境变量（推荐）

```bash
export AUTH_TOKEN="你复制的token值"
pnpm test
```

#### 配置方式 2：直接修改代码

编辑 `tests/fixtures.ts`，将 `AUTH_TOKEN` 的默认值改为你的 token：
```typescript
const AUTH_TOKEN = process.env.AUTH_TOKEN || '你的token值'
```

### 3. 运行测试

```bash
# 无头模式运行所有测试
pnpm test

# 有头模式（可以看到浏览器）
pnpm test:headed

# UI 模式（交互式调试）
pnpm test:ui

# 查看测试报告
pnpm test:report
```

## 测试文件结构

```text
tests/
├── fixtures.ts          # 自定义 fixture（自动注入 localStorage）
├── home.spec.ts         # 首页测试用例
└── navigation.spec.ts   # 导航菜单测试用例
```

## 测试覆盖

### 首页测试 (`home.spec.ts`)

- ✅ 页面标题显示
- ✅ 顶部导航菜单显示
- ✅ 数据表格显示
- ✅ Tab 切换功能
- ✅ 分页功能

### 导航测试 (`navigation.spec.ts`)

- ✅ 医学映射页面跳转
- ✅ 基础配置页面跳转
- ✅ 首页返回功能
- ✅ 无 console 错误检查

## 使用 MCP 辅助调试

Playwright MCP 工具可以帮助你快速验证和调试：

```typescript
// 1. 通过 MCP 快速验证元素选择器
mcp__playwright__browser_snapshot()

// 2. 实时交互测试
mcp__playwright__browser_click({ ref: 'e123' })

// 3. 检查控制台错误
mcp__playwright__browser_console_messages({ level: 'error' })

// 4. 查看网络请求
mcp__playwright__browser_network_requests()
```

## CI/CD 集成

在 `.github/workflows/test.yml` 中添加：

\`\`\`yaml
- name: Install dependencies
  run: pnpm install

- name: Install Playwright browsers
  run: npx playwright install --with-deps chromium

- name: Run tests
  run: pnpm test

- name: Upload test report
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
\`\`\`

## 编写新测试

参考 `tests/home.spec.ts` 的模式：

\`\`\`typescript
import { test, expect } from './fixtures'

test.describe('功能模块名称', () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    await authenticatedPage.goto('/#/your-page')
    await authenticatedPage.waitForLoadState('networkidle')
  })

  test('测试用例描述', async ({ authenticatedPage }) => {
    // 你的测试逻辑
    await expect(authenticatedPage.locator('selector')).toBeVisible()
  })
})
\`\`\`
