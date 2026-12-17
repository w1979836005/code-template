<script setup lang="ts">
/**
 * 首页右栏 - 归档（按月）
 * 007 参考：index.html 的 section.card.widget（.widget__head「归档 / 全部」+ nav.archive-list）
 * 假数据：等接上归档接口后换成接口数据
 */
const archives = [
  { id: 1, label: '2026 年 3 月', count: 8 },
  { id: 2, label: '2026 年 2 月', count: 12 },
  { id: 3, label: '2026 年 1 月', count: 6 },
  { id: 4, label: '2025 年 12 月', count: 9 },
  { id: 5, label: '2025 年 11 月', count: 11 },
]
</script>

<template>
  <section class="rounded-card border border-line bg-surface px-[18px] pt-[18px] pb-4">
    <div class="mb-3 flex items-center justify-between">
      <h3 class="font-serif text-[15.5px] font-semibold tracking-[-0.005em]">归档</h3>
      <RouterLink to="/archive" class="text-sm text-ink-3 transition-colors duration-160 hover:text-brand">
        全部
      </RouterLink>
    </div>

    <nav class="flex flex-col" aria-label="按月归档">
      <RouterLink
        v-for="item in archives"
        :key="item.id"
        to="/archive"
        class="flex h-[30px] items-center border-b border-dashed border-line text-[14.5px] text-ink-2 transition-colors duration-160 last:border-b-0 hover:text-brand-ink"
      >
        {{ item.label }}
        <span class="ml-auto text-[13.5px] text-ink-4">{{ item.count }}</span>
      </RouterLink>
    </nav>
  </section>
</template>
