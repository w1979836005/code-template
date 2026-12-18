<script setup lang="ts">
/**
 * 专题卡片（专题总览页）
 * 007 参考：topics.html 的 .topicgrid > a.topiccard
 *   - 卡面：白底、1px line 描边、圆角 14、overflow hidden；悬停上浮 2px + line-2 + sh-2
 *   - .topiccard__cover：顶部 100px 的封面配色块（纯 CSS 渐变，007 里是 .cover.cv-x）
 *   - .topiccard__body：14 / 16 / 16 内边距，纵向 gap 6
 *   - .topiccard__t：衬线 16.5px 粗体；.topiccard__d：衬线 14.5px / 1.68
 *   - .topiccard__m：13.5px ink-4，篇数 · 更新状态
 * 数据由 TopicsView 传入：{ id, title, description, cover, postCount, statusText }
 */
defineProps<{
  topic: {
    id: number
    title: string
    description: string
    /** 封面配色类：cover-a ~ cover-f */
    cover: string
    postCount: number
    statusText: string
  }
}>()
</script>

<template>
  <!-- 007: a.topiccard -->
  <RouterLink
    :to="`/topic/${topic.id}`"
    class="flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-[border-color,transform,box-shadow] duration-200 ease-soft hover:-translate-y-0.5 hover:border-line-2 hover:shadow-pop"
  >
    <!-- 007: .topiccard__cover.cover.cv-x（纯 CSS 封面配色） -->
    <div class="cover-art h-[100px]" :class="topic.cover"></div>

    <!-- 007: .topiccard__body -->
    <div class="flex flex-col gap-1.5 px-4 pt-3.5 pb-4">
      <!-- 007: .topiccard__t -->
      <span class="font-serif text-[16.5px] font-bold tracking-[-0.006em]">{{ topic.title }}</span>

      <!-- 007: .topiccard__d -->
      <span class="font-serif text-[14.5px] leading-[1.68] text-ink-2">
        {{ topic.description }}
      </span>

      <!-- 007: .topiccard__m（篇数 · 更新状态） -->
      <span class="mt-[3px] flex items-center gap-2.5 text-[13.5px] text-ink-4">
        <span>{{ topic.postCount }} 篇</span>
        <span aria-hidden="true">·</span>
        <span>{{ topic.statusText }}</span>
      </span>
    </div>
  </RouterLink>
</template>
