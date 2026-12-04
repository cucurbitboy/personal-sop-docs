import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const [relative, suppliedTitle] = process.argv.slice(2)
if (!relative || !relative.endsWith('.md')) throw new Error('用法：npm run note:new -- shell/新笔记.md "标题"')
const file = path.resolve(root, relative)
const rel = path.relative(root, file)
if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).some(part => part.startsWith('.') || ['node_modules', 'resume-site', 'demo'].includes(part))) {
  throw new Error('请在本项目的笔记目录内创建 Markdown。')
}
const title = (suppliedTitle || path.basename(file, '.md')).replace(/[\r\n]/g, ' ').trim()
const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
fs.mkdirSync(path.dirname(file), { recursive: true })
fs.writeFileSync(file, `---\ncreated: ${date}\n---\n\n# ${title}\n\n`, { flag: 'wx' })
console.log(`已创建 ${rel}（${date}）。已有文件不会覆盖；请在主题入口补上链接。`)
