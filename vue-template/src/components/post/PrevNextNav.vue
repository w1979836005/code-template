<script setup lang="ts">
/**
 * 文章详情 - 上一篇 / 下一篇
 * 007 参考：post.html 的 nav.prevnext（a + a.next，各自带 span.k 标签 + span.t 标题）
 * 结构：两列等宽（≤900 收成单列），每格是描边卡，悬停描边加深 + 浅灰底
 */
interface PrevNextItem {
  id: number
  title: string
}

defineProps<{
  prev?: PrevNextItem
  next?: PrevNextItem
}>()
</script>

<template>
  <!-- 007: .prevnext —— 20/32/4 内边距 + 12px 间距；≤900 单列、右对齐的「下一篇」改回左对齐 -->
  <nav
    v-if="prev || next"
    class="grid grid-cols-2 gap-3 px-8 pt-5 pb-1 max-[900px]:grid-cols-1 max-[900px]:px-[18px] max-[900px]:pt-4"
    aria-label="上一篇 / 下一篇"
  >
    <RouterLink
      v-if="prev"
      :to="`/post/${prev.id}`"
      class="flex flex-col gap-[5px] rounded-inner border border-line px-[15px] py-[13px] transition-[border-color,background-color] duration-160 ease-soft hover:border-line-2 hover:bg-surface-2"
    >
      <span class="text-[13px] tracking-[0.06em] text-ink-4">上一篇</span>
      <span class="text-[15px] leading-[1.5] font-medium">{{ prev.title }}</span>
    </RouterLink>

    <RouterLink
      v-if="next"
      :to="`/post/${next.id}`"
      class="flex flex-col gap-[5px] rounded-inner border border-line px-[15px] py-[13px] text-right transition-[border-color,background-color] duration-160 ease-soft hover:border-line-2 hover:bg-surface-2 max-[900px]:text-left"
    >
      <span class="text-[13px] tracking-[0.06em] text-ink-4">下一篇</span>
      <span class="text-[15px] leading-[1.5] font-medium">{{ next.title }}</span>
    </RouterLink>
  </nav>
</template>
