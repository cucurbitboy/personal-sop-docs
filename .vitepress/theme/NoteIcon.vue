<script setup lang="ts">
defineProps<{ name: string }>()
const paths: Record<string, string> = {
  spark: 'm12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7L12 3Z',
  code: 'm8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14',
  orbit: 'M21 12a9 9 0 1 1-9-9m-4 1c-4 5-4 11 0 16m8-16c4 5 4 11 0 16M3 12h18M16 4h5m-2.5-2.5v5',
  palette: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1a1.5 1.5 0 0 1 0-3h5a4 4 0 0 0 4-4c0-4-5-7-9-7ZM7 9h.01M11 6h.01M16 8h.01M6 14h.01',
  coffee: 'M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm12 1h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2M3 21h15',
  database: 'M20 6c0 2-4 3-8 3S4 8 4 6s4-3 8-3 8 1 8 3ZM4 6v12c0 2 4 3 8 3s8-1 8-3V6M4 12c0 2 4 3 8 3s8-1 8-3',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  terminal: 'M4 4h16v16H4V4Zm3 4 4 4-4 4m6 0h4',
  box: 'm12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10v9M3 8l9 5 9-5M7.5 5.5l9 5',
  monitor: 'M3 4h18v13H3V4Zm5 17h8m-4-4v4',
  tool: 'M14 6a5 5 0 0 0-6 6L3 17a3 3 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-4-4 3-3Z',
  folder: 'M3 6h7l2 3h9v11H3V6Zm0 0V4h7l2 2h7v3',
  book: 'M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1m0-15c3-2 7-2 10-1v15c-3-1-7-1-10 1V5Z',
  chevron: 'm9 5 7 7-7 7',
  leaf: 'M5 19C1 10 7 3 21 3c0 14-7 20-16 16Zm0 0L15 9',
}
</script>
<template><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="paths[name] || paths.book" /></svg></template>
