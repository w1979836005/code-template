<script setup lang="ts">
/**
 * 首页左栏 - 标签云
 * 007 参考：index.html 的 .rail__block.rail__block--tags（.label + .tag-cloud > a.chip.chip--plain）
 * 假数据：等接上标签接口后换成接口数据
 */
const tags = ['CSS', '排版', '设计系统', '动效', '无障碍', '性能', '工作流', '颜色']
</script>

<template>
  <div class="flex flex-col gap-1 max-[900px]:hidden">
    <span class="mb-1.5 px-2.5 text-[13px] font-semibold tracking-[0.1em] text-ink-4 uppercase">
      标签
    </span>
    <div class="flex flex-wrap gap-1.5 px-2.5">
      <RouterLink
        v-for="tag in tags"
        :key="tag"
        to="/tags"
        class="inline-flex h-[28px] items-center rounded-tag border border-line bg-surface-2 px-2.5 text-[13.5px] font-normal tracking-[0.02em] text-ink-2 transition-[background-color,color,border-color] duration-160 hover:border-brand-line hover:bg-brand-soft hover:text-brand-ink"
      >
        {{ tag }}
      </RouterLink>
    </div>
  </div>
</template>
