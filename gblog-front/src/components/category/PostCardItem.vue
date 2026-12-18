<script setup lang="ts">
/**
 * 文章卡片（分类详情 / 专题详情共用的网格卡）
 * 007 参考：category.html、topic.html 的 .postgrid > a.pcard
 *   - 卡面：白底、1px line 描边、圆角 14、内边距 19 / 20 / 17；悬停上浮 2px + line-2 + sh-2
 *   - .pcard__m：分类胶囊（.chip，26px 高）+ 日期，13.5px ink-4
 *   - .pcard__t：衬线 17px 粗体 / 1.48；.pcard__d：衬线 14.5px / 1.72，最多三行
 *   - .pcard__f：虚线上边框，作者 · 阅读 · 时长，13.5px ink-4
 * 数据由 CategoryView / TopicView 传入
 */
defineProps<{
  post: {
    id: number
    title: string
    summary: string
    categoryName: string
    publishedAt: string
    authorName: string
    viewCount: string
    readMinutes: number
  }
}>()
</script>

<template>
  <!-- 007: a.pcard -->
  <RouterLink
    :to="`/post/${post.id}`"
    class="flex flex-col gap-[9px] rounded-card border border-line bg-surface px-5 pt-[19px] pb-[17px] transition-[border-color,transform,box-shadow] duration-200 ease-soft hover:-translate-y-0.5 hover:border-line-2 hover:shadow-pop"
  >
    <!-- 007: .pcard__m（分类胶囊 + 日期） -->
    <span class="flex items-center gap-2 text-[13.5px] text-ink-4">
      <!-- 007: .chip（第 25 节补偿后高 26px、左右 10px） -->
      <span
        class="inline-flex h-[26px] items-center rounded-tag bg-brand-soft px-2.5 text-[13.5px] font-medium tracking-[0.02em] text-ink"
      >
        {{ post.categoryName }}
      </span>
      <span>{{ post.publishedAt }}</span>
    </span>

    <!-- 007: .pcard__t -->
    <span class="font-serif text-[17px] leading-[1.48] font-bold tracking-[-0.008em]">
      {{ post.title }}
    </span>

    <!-- 007: .pcard__d（最多三行） -->
    <span class="line-clamp-3 font-serif text-[14.5px] leading-[1.72] text-ink-2">
      {{ post.summary }}
    </span>

    <!-- 007: .pcard__f（作者 · 阅读 · 时长） -->
    <span
      class="mt-auto flex items-center gap-2.5 border-t border-dashed border-line pt-[11px] text-[13.5px] text-ink-4"
    >
      <span>{{ post.authorName }}</span>
      <span aria-hidden="true">·</span>
      <span>{{ post.viewCount }} 阅读</span>
      <span aria-hidden="true">·</span>
      <span>{{ post.readMinutes }} 分钟</span>
    </span>
  </RouterLink>
</template>
