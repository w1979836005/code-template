<script setup lang="ts">
/**
 * 归档页 - 单个年份板块
 * 007 参考：archive.html 的 .years > section（.year__h 年份 + 篇数 / 数个 .year__m 月份分组，组内是 .arc__items）
 * 数据由 ArchiveView 传入：{ year, total, months: [{ month, posts }] }
 */
import ArcList from '@/components/common/ArcList.vue'

interface ArchivePost {
  id: number
  date: string
  title: string
  categoryName?: string
}

interface ArchiveMonth {
  /** 月份数字，模板里拼成「3 月」 */
  month: number
  posts: ArchivePost[]
}

defineProps<{
  year: number
  /** 该年份的文章总数（007 里是「12 篇」这种） */
  total: number
  months: ArchiveMonth[]
}>()
</script>

<template>
  <section>
    <!-- 年份 + 篇数：底部一条 2px 墨线（007: .year__h） -->
    <div class="flex items-baseline gap-2.5 border-b-2 border-ink pb-2">
      <b class="font-serif text-[36px] leading-none font-bold tracking-[-0.045em]">{{ year }}</b>
      <span class="text-[14px] text-ink-4">{{ total }} 篇</span>
    </div>

    <!-- 按月分组 -->
    <div v-for="group in months" :key="group.month" class="mt-4">
      <h4 class="mb-1 font-serif text-[12.5px] font-semibold tracking-[0.12em] text-ink-4">
        {{ group.month }} 月
      </h4>
      <ArcList :items="group.posts" />
    </div>
  </section>
</template>
