<script setup lang="ts">
/**
 * 分类大卡片（分类总览页）
 * 007 参考：categories.html 的 .catgrid2 > a.catbig
 *   - 卡面：白底、1px line 描边、圆角 14、内边距 22 / 22 / 20；悬停上浮 2px + line-2 描边 + sh-2
 *   - .catbig__top：序号（衬线、13.5px、字距 0.12em）+ 篇数（贴右、14px）
 *   - .catbig__n：衬线 22.5px 粗体；.catbig__d：衬线 15px / 1.72
 *   - .catbig__last：虚线上边框 + 单行省略，「最近：」用 ink-4
 * 数据由 CategoriesView 传入：{ id, name, description, postCount, latestPostTitle }
 */
defineProps<{
  category: {
    id: number
    name: string
    description: string
    postCount: number
    latestPostTitle: string
  }
}>()
</script>

<template>
  <!-- 007: a.catbig -->
  <RouterLink
    :to="`/category/${category.id}`"
    class="flex flex-col gap-[9px] rounded-card border border-line bg-surface px-[22px] pt-[22px] pb-5 transition-[border-color,transform,box-shadow] duration-200 ease-soft hover:-translate-y-0.5 hover:border-line-2 hover:shadow-pop"
  >
    <!-- 007: .catbig__top（序号 + 篇数） -->
    <span class="flex items-baseline gap-2">
      <!-- 007: .catbig__no -->
      <span class="font-serif text-[13.5px] font-semibold tracking-[0.12em] text-ink-4">
        {{ String(category.id).padStart(2, '0') }}
      </span>
      <!-- 007: .catbig__c -->
      <span class="ml-auto text-[14px] text-ink-4">{{ category.postCount }} 篇</span>
    </span>

    <!-- 007: .catbig__n -->
    <span class="font-serif text-[22.5px] font-bold tracking-[-0.022em]">{{ category.name }}</span>

    <!-- 007: .catbig__d -->
    <span class="font-serif text-[15px] leading-[1.72] text-ink-2">{{ category.description }}</span>

    <!-- 007: .catbig__last（最近一篇，单行省略） -->
    <span class="mt-0.5 truncate border-t border-dashed border-line pt-2.5 text-[14px] text-ink-3">
      <b class="font-normal text-ink-4">最近：</b>{{ category.latestPostTitle }}
    </span>
  </RouterLink>
</template>
