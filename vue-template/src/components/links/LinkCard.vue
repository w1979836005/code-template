<script setup lang="ts">
/**
 * 友链卡片
 * 007 参考：links.html 的 .linkgrid > a.linkcard（.linkcard__ava 首字头像 + .linkcard__n 站点名 + .linkcard__d 一句描述）
 * 样式出自 style.css 第 20 节：flex、间距 12、padding 15/16、悬停换边框 + 底色；.linkcard__d 用衬线
 * 链接是站外地址：<a target="_blank" rel="noopener">
 * isOnline 为 0（站点暂时打不开）时整卡置灰 —— 设计稿没有对应类，这里用降低不透明度实现
 */
interface LinkItemData {
  id: number
  name: string
  url: string
  description: string
  /** 1 = 可访问；0 = 暂时打不开（整卡置灰） */
  isOnline?: number
}

defineProps<{ link: LinkItemData }>()
</script>

<template>
  <a
    :href="link.url"
    target="_blank"
    rel="noopener"
    class="flex items-start gap-3 rounded-inner border border-line px-4 py-[15px] transition-[border-color,background-color] duration-160 ease-soft hover:border-line-2 hover:bg-surface-2"
    :class="link.isOnline === 0 ? 'opacity-[0.55]' : ''"
  >
    <!-- 007: .linkcard__ava（38px 圆角方块 + 深色渐变 + 首字） -->
    <span
      class="avatar-grad grid size-[38px] flex-none place-items-center rounded-inner text-[15px] font-semibold"
    >
      {{ link.name.slice(0, 1) }}
    </span>

    <span class="min-w-0">
      <span class="block text-[15.5px] font-semibold">{{ link.name }}</span>
      <span class="mt-[3px] block font-serif text-[14px] leading-[1.62] text-ink-3">
        {{ link.description }}
      </span>
    </span>
  </a>
</template>
