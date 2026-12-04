import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import HomePage from './HomePage.vue'
import LifePage from './LifePage.vue'
import NoteMeta from './NoteMeta.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(NoteMeta) }),
  enhanceApp({ app }) {
    app.component('HomePage', HomePage)
    app.component('LifePage', LifePage)
  },
} satisfies Theme
