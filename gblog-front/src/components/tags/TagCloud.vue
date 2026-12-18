<script setup lang="ts">
/**
 * 标签云（全部标签页）
 * 007 参考：tags.html 的 .cloud > a[data-w]（data-w 控制字号档位）+ span.n 篇数
 *   - .cloud：flex 居中换行、gap 10、限宽 860；≤900 时 gap 收成 8
 *   - .cloud a：胶囊描边，padding 用第 25 节补偿后的 8 / 16
 *   - data-w：4 → 21px 墨黑 500 + 深一档描边；3 → 17.5px 墨黑；2 → 15.5px；1 → 14.5px
 *   - .n：12.5px ink-4
 */
interface CloudTag {
  id: number
  name: string
  postCount: number
  /** 字号档位：4 最大 → 1 最小，对应 007 的 data-w */
  weight: 1 | 2 | 3 | 4
}

defineProps<{ tags: CloudTag[] }>()

/* 字号档位 → 原子类（Tailwind 不认动态拼的类名，这里做成映射表） */
const weightClass: Record<1 | 2 | 3 | 4, string> = {
  1: 'border-line text-[14.5px] text-ink-2',
  2: 'border-line text-[15.5px] text-ink-2',
  3: 'border-line text-[17.5px] text-ink max-[900px]:text-[16px]',
  4: 'border-line-2 text-[21px] font-medium text-ink max-[900px]:text-[18px]',
}
</script>

<template>
  <!-- 007: .cloud -->
  <div class="mx-auto flex max-w-[860px] flex-wrap justify-center gap-2.5 max-[900px]:gap-2">
    <!-- 007: .cloud a -->
    <RouterLink
      v-for="tag in tags"
      :key="tag.id"
      :to="`/tag/${tag.id}`"
      class="inline-flex items-baseline gap-[7px] rounded-tag border bg-surface px-4 py-2 leading-[1.5] transition-[border-color,color,background-color] duration-160 hover:border-ink hover:text-ink"
      :class="weightClass[tag.weight]"
    >
      {{ tag.name }}
      <!-- 007: .cloud .n -->
      <span class="text-[12.5px] text-ink-4">{{ tag.postCount }}</span>
    </RouterLink>
  </div>
</template>
