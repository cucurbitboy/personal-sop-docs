import { createMarkdownRenderer } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDate, parseLifeEntries } from './life-entries.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const md = await createMarkdownRenderer(root)
const excluded = new Set(['.git', '.planning', '.vitepress', '.pnpm-store', 'node_modules', '.ipynb_checkpoints', 'demo', 'resume-site'])
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    if (excluded.has(d.name) || d.name.endsWith('_files')) return []
    const p = path.join(dir, d.name)
    return d.isDirectory() ? files(p) : d.name.endsWith('.md') ? [p] : []
  })
}
const errors = []
let linkCount = 0
const fail = (file, reason) => errors.push(`${path.relative(root, file)}: ${reason}`)
function checkUrl(file, url) {
  if (!url || /^(?:[\w+.-]+:|#|\/\/)/.test(url)) return
  const decoded = decodeURIComponent(url).split(/[?#]/)[0]
  if (!decoded) return
  linkCount++
  const target = path.resolve(decoded.startsWith('/') ? root : path.dirname(file), decoded.replace(/^\//, ''))
  const candidates = [target, target + '.md', target + '.html', path.join(target, 'index.md')]
  if (decoded.startsWith('/')) candidates.push(path.join(root, 'public', decoded.slice(1)))
  if (!candidates.some(p => fs.existsSync(p))) fail(file, `不存在的相对链接或附件：${url}`)
  if (!file.includes(`${path.sep}inbox${path.sep}`) && target.startsWith(path.join(root, 'inbox') + path.sep)) fail(file, '正式页面不能链接到未发布的 inbox')
}
function links(file, tokens) {
  for (const token of tokens) {
    if (token.type === 'link_open') checkUrl(file, token.attrGet('href'))
    if (token.type === 'image') checkUrl(file, token.attrGet('src'))
    if (token.children) links(file, token.children)
  }
}
const notes = files(root)
for (const file of notes) {
  const text = fs.readFileSync(file, 'utf8')
  const metadata = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] || ''
  for (const match of metadata.matchAll(/^(created|firstRecorded):\s*(.+)$/gm)) {
    if (!isDate(match[2].trim().replace(/^['"]|['"]$/g, ''))) fail(file, `${match[1]} 应为有效的 YYYY-MM-DD 日期`)
  }
  if (path.relative(root, file) === 'life/拾光.md') {
    try { parseLifeEntries(text, md) } catch (error) { fail(file, error.message) }
  }
  // VitePress page metadata is not Markdown body content.
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '')
  const tokens = md.parse(body, {})
  // inbox deliberately permits unstructured capture; only check its links.
  if (!file.includes(`${path.sep}inbox${path.sep}`)) {
    const headings = tokens.filter(t => t.type === 'heading_open').map(t => Number(t.tag.slice(1)))
    if (headings.filter(n => n === 1).length !== 1 || headings[0] !== 1) fail(file, '正文应以唯一的一级标题开始')
    headings.forEach((level, i) => { if (i && level > headings[i - 1] + 1) fail(file, '标题层级跳级') })
    for (const token of tokens.filter(t => t.type === 'fence')) {
      if (!token.info.trim()) fail(file, `第 ${token.map[0] + 1} 行代码块缺少语言；纯文本写 text`)
    }
  }
  links(file, tokens)
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else console.log(`通过：${notes.length} 篇 Markdown，${linkCount} 个内部文件或附件链接。`)
