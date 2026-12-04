import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const topics = [
  { slug: 'agent', name: 'AI 与 Agent', group: 'AI', icon: 'spark', color: 'sage', description: '模型、RAG 与智能体，把概念带到实践。' },
  { slug: 'javascript', name: 'JavaScript', group: '开发', icon: 'code', color: 'sand', description: '语言基础、Vue 与前端交互实践。' },
  { slug: 'react', name: 'React', group: '开发', icon: 'orbit', color: 'blue', description: '组件、状态与界面构建。' },
  { slug: 'css', name: 'CSS', group: '开发', icon: 'palette', color: 'rose', description: '布局、样式与 Tailwind CSS。' },
  { slug: 'java', name: 'Java', group: '开发', icon: 'coffee', color: 'peach', description: '面向对象、设计模式与 Spring 专题。' },
  { slug: 'python', name: 'Python', group: '开发', icon: 'code', color: 'blue', description: '语言理解、环境管理与应用开发。' },
  { slug: 'nestjs', name: 'NestJS', group: '开发', icon: 'layers', color: 'rose', description: '依赖注入、接口与后端服务。' },
  { slug: 'database', name: '数据库', group: '开发', icon: 'database', color: 'sage', description: 'SQL、索引与不同数据库的使用经验。' },
  { slug: 'shell', name: 'Shell', group: '运维', icon: 'terminal', color: 'sage', description: '脚本、文本处理与常用命令。' },
  { slug: 'docker', name: 'Docker', group: '运维', icon: 'box', color: 'blue', description: '容器、Compose 与开发环境。' },
  { slug: 'kubernetes', name: 'Kubernetes', group: '运维', icon: 'orbit', color: 'lavender', description: '集群、资源管理与服务部署。' },
  { slug: 'nginx', name: 'Nginx', group: '运维', icon: 'layers', color: 'sage', description: '代理、HTTPS 与 Web 服务配置。' },
  { slug: 'ubuntu', name: 'Ubuntu', group: '运维', icon: 'terminal', color: 'peach', description: '服务器环境、运维架构与排障。' },
  { slug: 'macos', name: 'macOS', group: '运维', icon: 'monitor', color: 'lavender', description: '开发环境、终端与日常效率。' },
  { slug: 'tools', name: '开发工具', group: '工具', icon: 'tool', color: 'sand', description: '测试、提交钩子与趁手的小工具。' },
  { slug: 'projects', name: '项目案例', group: '项目', icon: 'folder', color: 'peach', description: '具体场景中的实践与源码阅读。' },
]
function countNotes(dir: string): number {
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
    if (entry.name.startsWith('.') || entry.name.endsWith('_files') || ['demo', 'resume-site', 'skill'].includes(entry.name)) return sum
    if (entry.isDirectory()) return sum + countNotes(path.join(dir, entry.name))
    return sum + Number(entry.name.endsWith('.md') && !['index.md', 'README.md'].includes(entry.name))
  }, 0)
}
export default {
  watch: ['../../**/*.md'],
  load() {
    const categories = topics.map(topic => ({ ...topic, count: countNotes(path.join(root, topic.slug)) }))
    return { topics: categories, total: categories.reduce((sum, topic) => sum + topic.count, 0) }
  },
}
