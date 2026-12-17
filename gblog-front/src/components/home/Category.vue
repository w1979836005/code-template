<script setup lang="ts">
/**
 * 首页左栏 - 分类导航
 * 007 参考：index.html 的 .rail__block（.label + nav.side-nav，每项带 .count）
 * 假数据：等接上分类接口后换成接口数据
 */
const categories = [
  { id: 1, name: '设计系统', count: 24 },
  { id: 2, name: '前端工程', count: 31 },
  { id: 3, name: '阅读体验', count: 18 },
  { id: 4, name: '复盘', count: 12 },
  { id: 5, name: '随笔', count: 43 },
]
</script>

<template>
  <div class="flex flex-col gap-1 max-[900px]:flex-none max-[900px]:flex-row max-[900px]:items-center">
    <span
      class="mb-1.5 px-2.5 text-[13px] font-semibold tracking-[0.1em] text-ink-4 uppercase max-[900px]:hidden"
    >
      分类
    </span>
    <nav
      class="flex flex-col max-[900px]:flex-row max-[900px]:gap-1"
      aria-label="分类"
    >
      <RouterLink
        v-for="item in categories"
        :key="item.id"
        :to="`/category/${item.id}`"
        class="flex h-[37px] items-center gap-[9px] rounded-ctl px-2.5 text-[15px] text-ink-2 transition-[background-color,color,box-shadow] duration-160 hover:bg-hover hover:text-ink max-[900px]:border max-[900px]:border-line-2 max-[900px]:bg-surface max-[900px]:px-3 max-[900px]:whitespace-nowrap"
      >
        {{ item.name }}
        <span class="ml-auto text-[13.5px] font-normal text-ink-4 max-[900px]:hidden">
          {{ item.count }}
        </span>
      </RouterLink>
    </nav>
  </div>
</template>
