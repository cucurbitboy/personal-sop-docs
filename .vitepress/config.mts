import { defineConfig } from 'vitepress'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const base = '/podcast/'
const topics: Record<string, string> = {
  agent: 'AI 与 Agent', javascript: 'JavaScript 与前端', react: 'React', css: 'CSS',
  java: 'Java', python: 'Python', nestjs: 'NestJS', database: '数据库',
  shell: 'Shell', docker: 'Docker', kubernetes: 'Kubernetes', nginx: 'Nginx',
  ubuntu: 'Ubuntu', macos: 'macOS', tools: '开发工具', projects: '项目案例',
}
const labels: Record<string, string> = {
  ...topics, notes: '专题笔记', java_online: 'Java 课程', mysql: 'MySQL', postgresql: 'PostgreSQL',
  OOP: '面向对象基础', Encapsulation: '封装', Inheritance: '继承', Generics: '泛型',
  Reflection: '反射', DesignPatterns: '设计模式', 'Spring-IOC': 'Spring IOC',
  'Spring-JDBC': 'Spring JDBC', SpringAOP: 'Spring AOP', 'personal-site': '个人站点',
  iflytek: 'iFlytek', 'spirit-fox': 'Spirit Fox', terminology: '术语库',
  south: 'South', 'ai-course-generator': 'AI Course Generator',
}
function title(file: string) {
  const text = fs.readFileSync(file, 'utf8')
  return text.match(/^#\s+(.+)$/m)?.[1].trim() || path.basename(file, '.md')
}
function route(rel: string) {
  return '/' + rel.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')
}
// 新笔记按目录自动进入侧栏；附件、示例源码和嵌套站点不进入博客导航。
function entries(rel: string): any[] {
  return fs.readdirSync(path.join(docsRoot, rel), { withFileTypes: true })
    .filter(d => !d.name.startsWith('.') && !d.name.endsWith('_files') && !['demo', 'resume-site', 'skill'].includes(d.name))
    .sort((a, b) => {
      const rank = (n: string) => n === 'index.md' ? 0 : n === 'README.md' ? 1 : 2
      return rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, 'zh-CN', { numeric: true })
    })
    .flatMap(d => {
      const child = `${rel}/${d.name}`
      if (d.isDirectory()) {
        const items = entries(child)
        return items.length ? [{ text: labels[d.name] || d.name, collapsed: true, items }] : []
      }
      return d.name.endsWith('.md') ? [{ text: title(path.join(docsRoot, child)), link: route(child) }] : []
    })
}
const sidebar = Object.fromEntries(Object.entries(topics).map(([dir, text]) => [
  `/${dir}/`, [{ text, items: entries(dir) }],
]))

export default defineConfig({
  title: '个人知识库',
  description: '按主题沉淀理解、操作经验与复习要点',
  base,
  // 暂存、维护记录与示例工程不发布，也不进入本地搜索。
  srcExclude: ['inbox/**', 'life/拾光.md', '.planning/**', '**/java/java_online/demo/**', '**/resume-site/**', '**/.ipynb_checkpoints/**', 'node_modules/**', '.pnpm-store/**'],
  ignoreDeadLinks: false,
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索笔记', buttonAriaLabel: '搜索笔记' },
          modal: {
            noResultsText: '没有找到相关笔记',
            resetButtonTitle: '清除搜索',
            displayDetails: '显示详情',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    outline: { label: '本页目录' },
    sidebarMenuLabel: '主题目录',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换浅色模式',
    darkModeSwitchTitle: '切换深色模式',
    docFooter: { prev: '上一篇', next: '下一篇' },
    nav: [
      { text: '知识导航', link: '/' },
      { text: '复习', link: '/review/' },
      { text: '生活拾光', link: '/life/' },
      { text: 'AI', link: '/agent/' },
      { text: '开发', items: ['javascript', 'react', 'css', 'java', 'python', 'nestjs', 'database'].map(dir => ({ text: topics[dir], link: `/${dir}/` })) },
      { text: '系统与运维', items: ['shell', 'docker', 'kubernetes', 'nginx', 'ubuntu', 'macos'].map(dir => ({ text: topics[dir], link: `/${dir}/` })) },
      { text: '工具', link: '/tools/' },
      { text: '项目', link: '/projects/' },
      { text: '记录规则', link: '/README' },
    ],
    sidebar,
    footer: { message: 'Released under the MIT License.', copyright: 'Copyright © 2026' },
  },
  // 旧文章地址只生成跳转页，不重复维护 Markdown 正文，也不污染搜索索引。
  async buildEnd(config) {
    const redirects: Record<string, string> = JSON.parse(fs.readFileSync(path.join(docsRoot, '.vitepress/redirects.json'), 'utf8'))
    for (const [from, to] of Object.entries(redirects)) {
      const destination = base + encodeURI(to.replace(/(^|\/)index$/, '$1')) + (to.endsWith('/index') ? '' : '.html')
      const escaped = destination.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${escaped}"><title>笔记已迁移</title><p>笔记已迁移到<a href="${escaped}">新地址</a>。</p><script>location.replace(${JSON.stringify(destination)} + location.search + location.hash)</script></html>`
      const output = path.join(config.outDir, from + '.html')
      fs.mkdirSync(path.dirname(output), { recursive: true })
      fs.writeFileSync(output, html)
    }
  },
})
