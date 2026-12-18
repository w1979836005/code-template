<script setup lang="ts">
/**
 * 文章详情 - 右栏「本文目录」
 * 007 参考：post.html 的 aside.stickycol > section.card.widget.toc（.widget__head + ol > li / li.toc__sub）
 *        + md.js 的 buildToc（h2 → li，h3 → li.toc__sub，右上角「到底部」指向最后一个小节）
 * 交互：script.js 第 7 段 —— 滚动时高亮当前小节（判定线是视口高度的 30%）；点击小节平滑滚动
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { MarkdownTocItem } from '@/utils/markdown'

const props = defineProps<{
  /** 由 PostView 用 gblogMarkdown.toc(md) 从同一份 Markdown 算出来 */
  items: MarkdownTocItem[]
}>()

const activeId = ref('')

/** 007: md.js 把「到底部」指向最后一个标题 */
const lastId = computed(() => props.items[props.items.length - 1]?.id ?? '')

function markActive() {
  const line = window.innerHeight * 0.3
  let active = ''
  for (const item of props.items) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top <= line) active = item.id
  }
  activeId.value = active
}

let ticking = false
function onScroll() {
  if (ticking) return
  ticking = true
  window.requestAnimationFrame(() => {
    markActive()
    ticking = false
  })
}

function scrollTo(id: string) {
  if (!id) return
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* 小节链接：h2 是一级（pl-11 / 14.5px），h3 缩进一级（pl-23 / 14px 灰字） */
function linkClass(item: MarkdownTocItem) {
  const sub = item.level >= 3
  const active = activeId.value === item.id
  return [
    'block border-l-2 py-[5px] leading-[1.55] transition-[color,border-color] duration-160 ease-soft',
    sub ? 'pl-[23px] text-[14px]' : 'pl-[11px] text-[14.5px]',
    active ? 'border-ink font-semibold' : 'border-transparent',
    /* 007 里 .toc li.toc__sub a 的优先级高于 .toc a.is-active / :hover，小节颜色始终是 ink-3 */
    sub ? 'text-ink-3' : active ? 'text-ink' : 'text-ink-2 hover:text-ink',
  ]
}

watch(
  () => props.items,
  () => nextTick(markActive),
)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', markActive)
  nextTick(markActive)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', markActive)
})
</script>

<template>
  <!-- 007: section.card.widget.toc（padding 18 / 18 / 16） -->
  <section
    v-if="items.length"
    class="rounded-card border border-line bg-surface px-[18px] pt-[18px] pb-4"
  >
    <div class="mb-3 flex items-center justify-between">
      <!-- 007 第 26 节：.widget__head h3 和正文标题一样走衬线 + 700 -->
      <h3 class="font-serif text-[15.5px] font-bold tracking-[-0.005em]">本文目录</h3>
      <a
        :href="`#${lastId}`"
        class="text-[14px] text-ink-3 transition-colors duration-160 hover:text-brand"
        @click.prevent="scrollTo(lastId)"
      >
        到底部
      </a>
    </div>

    <ol class="flex flex-col">
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          :class="linkClass(item)"
          :aria-current="activeId === item.id ? 'true' : undefined"
          @click.prevent="scrollTo(item.id)"
        >
          {{ item.text }}
        </a>
      </li>
    </ol>
  </section>
</template>
