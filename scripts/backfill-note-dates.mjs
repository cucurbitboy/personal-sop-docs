import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const moves = JSON.parse(fs.readFileSync(path.join(root, '.planning/blog-organization/moves.json'), 'utf8'))
const excluded = new Set(['node_modules', 'inbox', 'demo', 'resume-site', 'skill', 'life'])
function notes(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || entry.name.endsWith('_files') || excluded.has(entry.name)) return []
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? notes(file) : entry.name.endsWith('.md') ? [file] : []
  })
}
let count = 0
for (const file of notes(root)) {
  const text = fs.readFileSync(file, 'utf8')
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (/^(created|firstRecorded):/m.test(frontmatter?.[1] || '')) continue
  const rel = path.relative(root, file)
  const paths = [rel, ...Object.entries(moves).filter(([, to]) => to === rel).map(([from]) => from)]
  const dates = paths.flatMap(p => execFileSync('git', ['log', '--follow', '--format=%aI', '--', p], { cwd: root, encoding: 'utf8' }).trim().split('\n')).filter(Boolean).map(date => date.slice(0, 10)).sort()
  if (!dates.length) continue
  const metadata = `firstRecorded: ${dates[0]}\n`
  fs.writeFileSync(file, frontmatter ? text.replace(/^---\r?\n/, '---\n' + metadata) : `---\n${metadata}---\n\n${text}`)
  count++
}
console.log(`已补充 ${count} 篇笔记的首次 Git 收录日期；不推测实际创建时间。`)
