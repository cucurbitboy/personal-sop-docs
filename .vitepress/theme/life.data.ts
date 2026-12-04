import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseLifeEntries } from '../../scripts/life-entries.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const source = fileURLToPath(new URL('../../life/拾光.md', import.meta.url))
export default {
  watch: ['../../life/拾光.md'],
  async load() {
    const { createMarkdownRenderer } = await import('vitepress')
    const md = await createMarkdownRenderer(root, { html: false }, '/podcast/')
    // v-html is not processed by Vite's asset compiler; journal photos live in public/.
    const renderImage = md.renderer.rules.image!
    md.renderer.rules.image = (tokens, index, options, env, self) => {
      const src = tokens[index].attrGet('src') || ''
      if (src.startsWith('/') && !src.startsWith('//') && !src.startsWith('/podcast/')) {
        tokens[index].attrSet('src', '/podcast' + src)
      }
      return renderImage(tokens, index, options, env, self)
    }
    return parseLifeEntries(fs.readFileSync(source, 'utf8'), md).map(entry => ({
      ...entry,
      html: md.render(entry.body, { path: source, relativePath: 'life/拾光.md' }),
    }))
  },
}
