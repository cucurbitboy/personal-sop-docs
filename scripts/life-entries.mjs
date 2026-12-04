export const lifeCategories = ['生活', '心得', '摘抄', '日知']

export function isDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
}

// Markdown tokens distinguish real separators from --- inside code, lists or quotes.
export function parseLifeEntries(source, md) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const tokens = md.parse(lines.join('\n'), {})
  const headings = tokens.filter(t => t.type === 'heading_open' && t.tag === 'h2' && t.level === 0)
  const entries = headings.map((heading, index) => {
    const label = tokens[tokens.indexOf(heading) + 1].content
    const match = label.match(/^(\d{4}-\d{2}-\d{2})\s*\|\s*(生活|心得|摘抄|日知)\s*\|\s*(.+)$/)
    if (!match || !isDate(match[1])) throw new Error(`生活拾光第 ${heading.map[0] + 1} 行：请使用「## YYYY-MM-DD | 生活/心得/摘抄/日知 | 标题」和有效日期。`)
    const end = headings[index + 1]?.map[0] ?? lines.length
    const separator = tokens.find(t => t.type === 'hr' && t.level === 0 && t.map[0] >= heading.map[1] && t.map[0] < end)
    const body = lines.slice(heading.map[1], separator?.map[0] ?? end).join('\n').trim()
    if (!body) throw new Error(`生活拾光「${match[3]}」缺少正文。`)
    if (separator && lines.slice(separator.map[1], end).some(line => line.trim())) {
      throw new Error(`生活拾光第 ${separator.map[0] + 1} 行：分割线之后应开始下一条二级标题；条目内请用三级标题。`)
    }
    const bodyTokens = md.parse(body, {})
    const plain = bodyTokens.filter(t => t.type === 'inline').map(t =>
      (t.children || []).filter(child => ['text', 'code_inline', 'softbreak', 'hardbreak'].includes(child.type))
        .map(child => child.type.endsWith('break') ? ' ' : child.content).join('')).join(' ').trim()
    return { date: match[1], category: match[2], title: match[3].trim(), body,
      excerpt: plain.length > 100 ? plain.slice(0, 100) + '…' : plain, order: index }
  })
  return entries.sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order)
}
