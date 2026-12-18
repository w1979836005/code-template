<script setup lang="ts">
/**
 * 分页器
 * 007 参考：.pager（style.css 第 10 节 + 第 25 节补偿）
 *   - 容器：flex 居中、gap 6px、padding 20px、上边框 1px line
 *   - 按钮：33px 见方、圆角 8px、14.5px 灰字；hover 抬到 surface-2
 *   - 当前页：[aria-current="true"] 墨黑底 + 反白字 + 600
 *   - .gap：省略号，ink-4
 * 结构照 007 的 posts.html（12 页时是「1 2 3 … 13」）：≤7 页全展开，
 * 更多页时只留首尾 + 当前页左右各一页，中间用「…」收折
 *
 * 用在：分类详情、标签详情、专题详情（首页文章流有自己的分页标记，没走这里）
 */
import { computed } from 'vue'

const props = defineProps<{
  /** 当前页（从 1 开始） */
  page: number
  /** 总页数 */
  totalPages: number
}>()

const emit = defineEmits<{ 'update:page': [page: number] }>()

/* 总页数与当前页都夹到合法区间：接口数据没回来时不至于算出负数或越界页码 */
const total = computed(() => Math.max(1, Math.floor(props.totalPages || 1)))
const current = computed(() => Math.min(Math.max(1, Math.floor(props.page || 1)), total.value))

/* 页码序列：number 是页码，'gap' 是省略号 */
const items = computed<(number | 'gap')[]>(() => {
  const last = total.value

  /* 页数少就直接全列出来 */
  if (last <= 7) {
    return Array.from({ length: last }, (_, i) => i + 1)
  }

  /* 页数多：默认取当前页左右各一页；靠近两端时贴边显示三页 */
  let start = Math.max(1, current.value - 1)
  let end = Math.min(last, current.value + 1)
  if (current.value <= 3) {
    start = 1
    end = 3
  } else if (current.value >= last - 2) {
    start = last - 2
    end = last
  }

  const list: (number | 'gap')[] = []
  if (start > 1) {
    list.push(1)
    /* 只差一页就不用省略号了（start = 2 时 1、2 是连着的） */
    if (start > 2) list.push('gap')
  }
  for (let p = start; p <= end; p += 1) list.push(p)
  if (end < last) {
    if (end < last - 1) list.push('gap')
    list.push(last)
  }
  return list
})

function goTo(target: number) {
  const next = Math.min(Math.max(1, target), total.value)
  if (next === current.value) return
  emit('update:page', next)
}
</script>

<template>
  <!-- 007: .pager -->
  <nav
    id="pager"
    class="flex items-center justify-center gap-1.5 border-t border-line p-5"
    aria-label="分页"
  >
    <!-- 007: .pager button（aria-label="上一页"，到首页禁用） -->
    <button
      type="button"
      aria-label="上一页"
      :disabled="current <= 1"
      class="grid h-[33px] min-w-[33px] place-items-center rounded-ctl px-[9px] text-[14.5px] text-ink-2 transition-[background-color,color] duration-160"
      :class="current <= 1 ? 'cursor-not-allowed opacity-40' : 'hover:bg-surface-2 hover:text-ink'"
      @click="goTo(current - 1)"
    >
      <svg class="i size-3.5 rotate-180" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9.5 6l6 6-6 6" />
      </svg>
    </button>

    <template v-for="(item, index) in items" :key="index">
      <!-- 007: .pager .gap -->
      <span v-if="item === 'gap'" class="px-0.5 text-ink-4" aria-hidden="true">…</span>
      <button
        v-else
        type="button"
        :aria-current="current === item ? 'true' : undefined"
        class="h-[33px] min-w-[33px] rounded-ctl px-[9px] text-[14.5px] transition-[background-color,color] duration-160"
        :class="
          current === item
            ? 'bg-ink font-semibold text-on-solid'
            : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
        "
        @click="goTo(item)"
      >
        {{ item }}
      </button>
    </template>

    <button
      type="button"
      aria-label="下一页"
      :disabled="current >= total"
      class="grid h-[33px] min-w-[33px] place-items-center rounded-ctl px-[9px] text-[14.5px] text-ink-2 transition-[background-color,color] duration-160"
      :class="
        current >= total ? 'cursor-not-allowed opacity-40' : 'hover:bg-surface-2 hover:text-ink'
      "
      @click="goTo(current + 1)"
    >
      <svg class="i size-3.5" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9.5 6l6 6-6 6" />
      </svg>
    </button>
  </nav>
</template>
