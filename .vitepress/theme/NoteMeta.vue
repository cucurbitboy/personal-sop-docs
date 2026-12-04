<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
const { frontmatter } = useData()
const date = computed(() => frontmatter.value.created || frontmatter.value.firstRecorded)
</script>

<template>
  <div v-if="date" class="note-meta" :title="frontmatter.created ? '笔记的创建日期' : '可追溯的最早 Git 收录日期，不代表实际写作日期'">
    <span>{{ frontmatter.created ? '创建于' : '首次收录' }}</span><time :datetime="String(date)">{{ String(date).slice(0, 10) }}</time>
  </div>
</template>
