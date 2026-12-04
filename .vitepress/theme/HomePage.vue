<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from './home.data'
import NoteIcon from './NoteIcon.vue'

const selected = ref('全部')
const filters = ['全部', 'AI', '开发', '运维', '工具', '项目']
const visibleTopics = computed(() => data.topics.filter(topic => selected.value === '全部' || topic.group === selected.value))
const starts = [
  { title: 'Shell 文本工具速记', tag: 'SHELL', description: 'grep 挑行，cut 切字段，awk 按字段处理。', url: '/shell/03-文本工具', icon: 'terminal', color: 'sage' },
  { title: 'RAG 与 GraphRAG', tag: 'AI · AGENT', description: '从检索增强生成到知识图谱，串起概念。', url: '/agent/RAG学习', icon: 'spark', color: 'lavender' },
  { title: '本机 Python 环境记录', tag: 'PYTHON', description: '理清 pyenv、venv、Conda 与 uv 的分工。', url: '/python/python环境说明', icon: 'code', color: 'sand' },
]
</script>

<template>
  <div class="notebook">
    <section class="garden-hero" aria-labelledby="garden-title">
      <svg class="garden-landscape" viewBox="0 0 1200 340" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="955" cy="96" r="45" fill="var(--garden-sun)" />
        <path d="M565 340c142-227 237-164 328-199 106-41 163-37 307-74v273H565Z" fill="var(--garden-hill-back)" />
        <path d="M463 340c149-122 238-121 356-81 100 34 214-101 381-92v173H463Z" fill="var(--garden-hill-front)" />
        <path d="M709 340c100-100 172-79 252-122m-151 122c113-72 230-42 390-97m-251 97c95-27 162-22 251-46" stroke="var(--garden-contour)" stroke-width="1.5" />
        <path d="M1030 75c9-9 17-9 26 0 9-9 17-9 26 0m-292 37c6-6 12-6 18 0 6-6 12-6 18 0" stroke="var(--garden-contour)" stroke-width="2" stroke-linecap="round" />
      </svg>
      <div class="hero-copy">
        <span class="eyebrow"><span class="tiny-dot"></span> MY DIGITAL NOTEBOOK</span>
        <h2 id="garden-title">记录所学，<br />常读常新<span class="hero-period">。</span></h2>
        <p>把零散的理解，整理成自己的知识。<br class="mobile-break" />在实践中沉淀，在温习中连接。</p>
        <div class="hero-actions">
          <a class="notebook-button primary" href="#topics">探索知识主题</a>
          <a class="notebook-button quiet" :href="withBase('/review/')"><NoteIcon name="book" />开始复习</a>
        </div>
      </div>
      <span class="landscape-caption">A LITTLE LEARNING, EVERY DAY.</span>
    </section>

    <div class="notebook-columns">
      <aside class="notebook-aside" aria-label="知识库概况">
        <section class="profile-panel paper-panel">
          <div class="profile-mark" aria-hidden="true"><NoteIcon name="leaf" /></div>
          <h2>我的知识花园</h2>
          <p>写给未来的自己，<br />也分享给同路的人。</p>
          <div class="notebook-stats">
            <div><strong>{{ data.total }}</strong><span>篇笔记</span></div>
            <div><strong>{{ data.topics.length }}</strong><span>个主题</span></div>
          </div>
          <a :href="withBase('/README')" class="profile-link">我的记录方式 <NoteIcon name="chevron" /></a>
        </section>
        <section class="aside-index paper-panel">
          <h2><span class="section-marker"></span>快速抵达</h2>
          <a :href="withBase('/agent/')"><NoteIcon name="spark" /><span>AI 与 Agent</span><NoteIcon name="chevron" /></a>
          <a :href="withBase('/shell/')"><NoteIcon name="terminal" /><span>Shell 专题</span><NoteIcon name="chevron" /></a>
          <a :href="withBase('/projects/')"><NoteIcon name="folder" /><span>项目实践</span><NoteIcon name="chevron" /></a>
          <a :href="withBase('/tools/')"><NoteIcon name="tool" /><span>开发工具</span><NoteIcon name="chevron" /></a>
        </section>
        <div class="margin-note"><span>写下来，是为了想清楚。</span><span>再翻开，是为了记得住。</span><span class="note-rule"></span></div>
      </aside>

      <div class="notebook-main">
        <section class="review-banner" aria-labelledby="review-title">
          <div class="review-illustration" aria-hidden="true"><NoteIcon name="book" /><span>?</span></div>
          <div class="review-copy"><span class="eyebrow">TIME TO REVISIT</span><h2 id="review-title">给记忆一点回响</h2><p>每两三天，留一点时间给学过的知识。</p></div>
          <a :href="withBase('/shell/06-闭卷自测卡')" class="review-button">打开自测卡 <NoteIcon name="chevron" /></a>
        </section>

        <a class="life-home-link paper-panel" :href="withBase('/life/')"><span class="life-home-icon"><NoteIcon name="leaf" /></span><span><strong>生活拾光</strong><small>生活、心得、喜欢的句子，还有每天一点新知。</small></span><NoteIcon name="chevron" /></a>

        <section id="topics" class="topic-section" aria-labelledby="topic-title">
          <div class="section-heading"><div><span class="eyebrow">EXPLORE BY TOPIC</span><h2 id="topic-title">沿着主题，慢慢深入</h2></div><span class="section-caption">理解 · 实践 · 记忆</span></div>
          <div class="topic-filters" role="group" aria-label="筛选知识主题">
            <button v-for="filter in filters" :key="filter" type="button" :aria-pressed="selected === filter" :class="{ active: selected === filter }" @click="selected = filter">{{ filter }}</button>
          </div>
          <span class="sr-only" role="status">显示 {{ visibleTopics.length }} 个主题</span>
          <div class="topic-grid">
            <a v-for="topic in visibleTopics" :key="topic.slug" :href="withBase(`/${topic.slug}/`)" class="topic-card paper-panel">
              <div class="topic-card-top"><span class="topic-icon" :class="topic.color"><NoteIcon :name="topic.icon" /></span><span class="topic-count">{{ topic.count }} 篇</span></div>
              <h3>{{ topic.name }}</h3><p>{{ topic.description }}</p>
              <div class="topic-card-bottom"><span>{{ topic.group }}</span><NoteIcon name="chevron" /></div>
            </a>
          </div>
        </section>

        <section class="reading-section" aria-labelledby="reading-title">
          <div class="section-heading"><div><span class="eyebrow">A PLACE TO START</span><h2 id="reading-title">从这里读起</h2></div></div>
          <div class="reading-list paper-panel">
            <a v-for="(post, index) in starts" :key="post.url" :href="withBase(post.url)" class="reading-item">
              <span class="reading-number">0{{ index + 1 }}</span>
              <div class="reading-copy"><span>{{ post.tag }}</span><h3>{{ post.title }}</h3><p>{{ post.description }}</p></div>
              <span class="topic-icon" :class="post.color"><NoteIcon :name="post.icon" /></span>
              <NoteIcon name="chevron" class="reading-chevron" />
            </a>
          </div>
        </section>
        <p class="notebook-ending"><NoteIcon name="leaf" />知识不必一次完整，保持生长就好。</p>
      </div>
    </div>
  </div>
</template>
