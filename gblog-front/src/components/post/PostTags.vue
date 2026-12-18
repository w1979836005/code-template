<script setup lang="ts">
/**
 * 文章详情 - 标签行（一篇文章可以有多个标签）
 * 007 参考：post.html 的 .article__tags（span.k「标签」+ 多个 a.chip）
 * 结构：上边框 + 左对齐的胶囊标签，点击跳标签详情 /tag/:id
 */
interface PostTag {
  id: number
  name: string
}

defineProps<{ tags: PostTag[] }>()
</script>

<template>
  <!-- 007: .article__tags —— 20/32/0 内边距 + 上边框；≤900 收到 16/18/0 -->
  <div
    class="mt-1 flex flex-wrap items-center gap-[7px] border-t border-line px-8 pt-5 max-[900px]:px-[18px] max-[900px]:pt-4"
  >
    <span class="mr-0.5 text-[13.5px] text-ink-4">标签</span>
    <RouterLink
      v-for="tag in tags"
      :key="tag.id"
      :to="`/tag/${tag.id}`"
      class="inline-flex h-[26px] items-center rounded-tag bg-brand-soft px-2.5 text-[13.5px] font-medium tracking-[0.02em] text-ink"
    >
      {{ tag.name }}
    </RouterLink>
  </div>
</template>
