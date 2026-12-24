<script setup lang="ts">
/**
 * 写作台「草稿箱」面板
 * 007 参考：write.html 的 section.card.wr-panel[aria-label="草稿箱"] + write.js 的 renderDrafts()
 * 结构：标题 + 数量 + 「新建」+ 草稿列表（每条：标题 / 时间 · 字数 / × 删除）
 * emit：open(draftId) 打开、remove(draftId) 删除、create() 新建 —— 由 WriteView 转给 store
 * 假数据：草稿列表来自 localStorage gblog-drafts，等接上草稿接口后换成接口数据
 */
import { computed } from 'vue'
import { gblogMarkdown } from '@/utils/markdown'
import { hhmm, useWriteStore } from '@/stores/write'

const store = useWriteStore()

const emit = defineEmits<{
  open: [draftId: string]
  remove: [draftId: string]
  create: []
}>()

/** 007: #wrDraftN —— 有草稿才显示「N 篇」 */
const countText = computed(() => (store.drafts.length ? store.drafts.length + ' 篇' : ''))

function chars(content: string): number {
  return gblogMarkdown.stats(content || '').chars
}
</script>

<template>
  <!-- 007: section.card.wr-panel[aria-label="草稿箱"] -->
  <section
    class="flex flex-col gap-[13px] rounded-card border border-line bg-surface px-4 pt-4 pb-[18px]"
    aria-label="草稿箱"
  >
    <!-- 007: .wr-panel__head -->
    <div class="flex items-baseline gap-2">
      <h3 class="text-[14.5px] font-semibold tracking-[0.01em]">草稿箱</h3>
      <!-- 007: .n -->
      <span class="ml-auto text-[12.5px] text-ink-4">{{ countText }}</span>
      <!-- 007: .wr-link#wrNew -->
      <button
        type="button"
        class="text-[13px] text-ink-3 underline decoration-line-2 underline-offset-[3px] transition-[color,text-decoration-color] duration-160 hover:text-ink hover:decoration-ink-3"
        @click="emit('create')"
      >
        新建
      </button>
    </div>

    <!-- 007: ul.wr-drafts#wrDrafts -->
    <ul
      class="flex max-h-[264px] flex-col gap-0.5 overflow-auto [scrollbar-color:var(--color-line-2)_transparent] [scrollbar-width:thin]"
    >
      <li v-if="!store.drafts.length" class="text-[13px] leading-[1.7] text-ink-4">
        还没有草稿。写下的内容会自动存在这台设备上。
      </li>

      <!-- 007: .wr-draft（当前这篇加 .is-current） -->
      <li
        v-for="item in store.drafts"
        :key="item.id"
        class="flex items-center gap-2 rounded-ctl px-1.5 py-[7px] transition-colors duration-160"
        :class="item.id === store.draft.id ? 'bg-brand-soft' : 'hover:bg-hover'"
      >
        <!-- 007: .wr-draft__t -->
        <button type="button" class="min-w-0 flex-1 text-left" @click="emit('open', item.id)">
          <b class="block truncate text-[13.5px] font-medium text-ink">{{
            item.title || '未命名草稿'
          }}</b>
          <span class="block text-[12px] text-ink-4">
            {{ hhmm(item.updatedAt) }} · {{ chars(item.content) }} 字
          </span>
        </button>

        <!-- 007: .wr-draft__del -->
        <button
          type="button"
          class="size-6 flex-none rounded-ctl text-[14px] leading-none text-ink-4 transition-colors duration-160 hover:bg-hover hover:text-ink"
          aria-label="删除草稿"
          @click="emit('remove', item.id)"
        >
          ×
        </button>
      </li>
    </ul>
  </section>
</template>
