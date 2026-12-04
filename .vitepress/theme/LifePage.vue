<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { data } from './life.data'
import { lifeCategories } from '../../scripts/life-entries.mjs'
import NoteIcon from './NoteIcon.vue'

const selected = ref('全部')
const query = ref('')
const page = ref(1)
const list = ref<HTMLElement>()
const filtered = computed(() => data.filter(entry =>
  (selected.value === '全部' || selected.value === entry.category) &&
  `${entry.title} ${entry.body} ${entry.date}`.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase())))
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / 6)))
const visible = computed(() => filtered.value.slice((page.value - 1) * 6, page.value * 6))
watch([selected, query], () => { page.value = 1 })
watch(pages, value => { page.value = Math.min(page.value, value) })
async function turnPage(delta: number) {
  page.value = Math.min(pages.value, Math.max(1, page.value + delta))
  await nextTick()
  list.value?.focus({ preventScroll: true })
  list.value?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="notebook life-notebook">
    <section class="life-hero" aria-labelledby="life-title">
      <div class="life-sun" aria-hidden="true"><NoteIcon name="leaf" /></div>
      <span class="eyebrow">LITTLE MOMENTS, LASTING LIGHT</span>
      <h2 id="life-title">生活拾光<span>把平常的日子，拾成喜欢的模样。</span></h2>
      <p>记一点生活，留一句喜欢的话。<br />每天学一点，也给自己留一点空白。</p>
      <div class="life-labels"><span>生活片段</span><span>所思所感</span><span>句子摘抄</span><span>每日一知</span></div>
    </section>

    <section class="life-feed" aria-labelledby="life-feed-title">
      <div class="section-heading"><div><span class="eyebrow">COLLECT THE ORDINARY</span><h2 id="life-feed-title">日子里的小收藏</h2></div><span class="section-caption">{{ data.length }} 则记录</span></div>
      <div class="life-toolbar">
        <div class="topic-filters" role="group" aria-label="筛选生活记录">
          <button v-for="category in ['全部', ...lifeCategories]" :key="category" :aria-pressed="selected === category" :class="{ active: selected === category }" @click="selected = category">{{ category }}</button>
        </div>
        <input v-model="query" class="life-search" type="search" aria-label="搜索生活记录" placeholder="找一句话、一点收获…" />
      </div>
      <p class="life-status" role="status">{{ filtered.length }} 则{{ selected === '全部' ? '拾光' : selected }} · 第 {{ page }} / {{ pages }} 页</p>
      <div ref="list" class="life-grid" tabindex="-1" aria-label="生活记录列表">
        <article v-for="entry in visible" :key="entry.order" class="life-card paper-panel" :data-category="entry.category">
          <div class="life-meta"><span>{{ entry.category }}</span><time :datetime="entry.date">{{ entry.date }}</time></div>
          <h3>{{ entry.title }}</h3>
          <p class="life-excerpt">{{ entry.excerpt }}</p>
          <details>
            <summary>展开阅读<span aria-hidden="true">＋</span></summary>
            <div class="life-body vp-doc" v-html="entry.html"></div>
          </details>
        </article>
      </div>
      <div v-if="!filtered.length" class="life-empty paper-panel"><NoteIcon name="leaf" /><h3>{{ data.length ? '暂时没有找到这束光' : '第一束光，留给今天' }}</h3><p>{{ data.length ? '换个分类或关键词，再找找看。' : '一段日常，一句摘抄，一个刚学到的小知识，都值得留下。' }}</p><button v-if="data.length" @click="selected = '全部'; query = ''">查看全部记录</button></div>
      <nav v-if="pages > 1" class="life-pagination" aria-label="生活记录分页"><button :disabled="page === 1" @click="turnPage(-1)">上一页</button><span>{{ page }} / {{ pages }}</span><button :disabled="page === pages" @click="turnPage(1)">下一页</button></nav>
      <p class="life-footnote">不必每天写很多，留住一点就好。<a :href="withBase('/README#生活拾光')">记录方式 <span aria-hidden="true">↗</span></a></p>
    </section>
  </div>
</template>
