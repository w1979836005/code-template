<script setup lang="ts">
/**
 * 紧凑文章列表（单行：日期 + 标题 + 可选分类）
 * 007 参考：.arc__items > a（.arc__date / .arc__t / .arc__cat）
 * 复用在：归档页（年月分组内）、标签详情、搜索页、404（也许你想看）
 *
 * 交互（007 第 24 段）：悬停整行左内边距从 0 推到 8px，标题加下划线（offset 3px，颜色 ink-3）
 */
interface ArcListItem {
  id: number
  /** 三位日期，例如 03-12 */
  date: string
  title: string
  /** 可选分类名（归档页不带，标签 / 搜索页带） */
  categoryName?: string
}

/* items 先设成可选：其他还没还原的页面里 <ArcList /> 是空标签，先给个空数组兜住 */
withDefaults(defineProps<{ items?: ArcListItem[] }>(), { items: () => [] })
</script>

<template>
  <div v-if="items.length" class="flex flex-col">
    <RouterLink
      v-for="item in items"
      :key="item.id"
      :to="`/post/${item.id}`"
      class="group flex items-baseline gap-3 border-b border-dashed border-line py-2 transition-[background-color,padding-left] duration-200 ease-soft last:border-b-0 hover:pl-2"
    >
      <!-- 日期：13.5px 灰字，固定 56px（007 第 25 段把宽度从 50 补到 56） -->
      <span class="w-14 flex-none text-[13.5px] text-ink-4">{{ item.date }}</span>

      <!-- 标题：衬线 15.5px，悬停加下划线 -->
      <span
        class="font-serif text-[15.5px] leading-[1.55] text-ink group-hover:underline group-hover:underline-offset-[3px] group-hover:decoration-ink-3"
      >
        {{ item.title }}
      </span>

      <!-- 可选分类：贴右，13.5px 灰字；≤900 隐藏（007 第 21 节 .arc__cat） -->
      <span
        v-if="item.categoryName"
        class="ml-auto flex-none text-[13.5px] text-ink-4 max-[900px]:hidden"
      >
        {{ item.categoryName }}
      </span>
    </RouterLink>
  </div>
</template>
