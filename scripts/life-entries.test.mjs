import test from 'node:test'
import assert from 'node:assert/strict'
import { createMarkdownRenderer } from 'vitepress'
import { parseLifeEntries, isDate } from './life-entries.mjs'
const md = await createMarkdownRenderer(process.cwd(), { html: false })

test('按日期倒序，同日保持原始顺序；支持分割线和二级标题分条', () => {
  const source = '# 拾光\n\n## 2026-11-22 | 生活 | 甲\n\n甲正文\n\n---\n\n## 2026-11-23 | 日知 | 乙\n\n**乙正文**\n\n## 2026-11-23 | 摘抄 | 丙\n\n> 丙正文'
  const entries = parseLifeEntries(source, md)
  assert.deepEqual(entries.map(e => e.title), ['乙', '丙', '甲'])
  assert.equal(entries[0].excerpt, '乙正文')
})
test('代码围栏和引用中的分割线、二级标题不切割记录', () => {
  const source = '# 拾光\n\n## 2026-11-23 | 日知 | 例子\n\n```markdown\n---\n## 2026-11-22 | 生活 | 不是条目\n```\n\n> ---\n\n### 子标题\n\n正文'
  const entries = parseLifeEntries(source, md)
  assert.equal(entries.length, 1)
  assert.ok(entries[0].body.includes('不是条目'))
  assert.ok(entries[0].body.includes('### 子标题'))
})
test('空列表正常，错误日期、分类和空正文在构建时提示', () => {
  assert.deepEqual(parseLifeEntries('# 拾光', md), [])
  for (const heading of ['2026-02-30 | 日知 | 无效', '2026-11-23 | 未知 | 分类', '写错了格式']) {
    assert.throws(() => parseLifeEntries(`# 拾光\n\n## ${heading}\n\n正文`, md), /有效日期/)
  }
  assert.throws(() => parseLifeEntries('# 拾光\n\n## 2026-11-23 | 日知 | 空', md), /缺少正文/)
  assert.equal(isDate('2024-02-29'), true)
  assert.equal(isDate('2026-02-29'), false)
})
test('不静默丢弃分割线后的正文', () => {
  assert.throws(() => parseLifeEntries('# 拾光\n\n## 2026-11-23 | 心得 | 例子\n\n前半\n\n---\n\n后半', md), /分割线之后/)
})
