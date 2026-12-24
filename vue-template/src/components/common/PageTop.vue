<script setup lang="ts">
/**
 * 页面顶部 meta 行
 * 007 参考：.pagetop > .meta（index / posts / archive / categories / category / tag / tag / shuoshuo / links / topic / topics / search 都有）
 * props.items：Array<{ text: string; to?: string }>，片段之间用「·」分隔
 *   例：[{ text: '共 128 篇' }, { text: '最近更新 2026-03-12' }, { text: '按列表查看', to: '/posts' }]
 * 说明：007 第 38 段把 .pagetop 收紧成一条状态条（padding-bottom 14 / margin-bottom 26），这里就按收紧后的尺寸
 */
interface PageTopItem {
  text: string
  /** 有 to 就渲染成链接（007 里「按列表查看 / 按专题浏览」这种跳转项） */
  to?: string
}

/* items 先设成可选：其他还没还原的页面（posts / tags / search / 404…）里 <PageTop /> 是空标签，先给个空数组兜住 */
withDefaults(defineProps<{ items?: PageTopItem[] }>(), { items: () => [] })
</script>

<template>
  <div v-if="items.length" id="pageTop" class="mb-[26px] border-b border-line-2 pb-3.5">
    <!-- 007: .pagetop .meta —— 14px、灰、自动换行，片段之间 8px -->
    <div class="flex flex-wrap items-center gap-2 text-[14px] text-ink-4">
      <template v-for="(item, index) in items" :key="item.text">
        <span v-if="index > 0" aria-hidden="true">·</span>
        <RouterLink
          v-if="item.to"
          :to="item.to"
          class="transition-colors duration-160 hover:text-ink"
        >
          {{ item.text }}
        </RouterLink>
        <span v-else>{{ item.text }}</span>
      </template>
    </div>
  </div>
</template>
