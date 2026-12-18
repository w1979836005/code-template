<script setup lang="ts">
/**
 * 留言列表
 * 007 参考：guestbook.html 的 .gbhead（「9 条留言 · 一般一周内回复」）+ .card.gbcard > .gblist
 * 样式出自 style.css 第 30 节：.gbhead 紧贴列表、.gbcard 首条不留分隔线、时间靠右、回复用细竖线标层级
 * 留言条目复用 common/CommentItem（007 留言列表的 .cmt 没有点赞 / 回复那一行，showActions 默认 false）
 */
import CommentItem from '@/components/common/CommentItem.vue'
import type { CommentItemData } from '@/types/comment'

withDefaults(
  defineProps<{
    list?: CommentItemData[]
    /** 007 留言列表每条没有 .cmt__acts；传 true 才显示点赞 / 回复（配合表单的 replyTo） */
    showActions?: boolean
  }>(),
  { list: () => [], showActions: false },
)

const emit = defineEmits<{
  like: [comment: CommentItemData]
  reply: [comment: CommentItemData]
}>()
</script>

<template>
  <!-- 007: .gbhead —— 数量当作列表抬头 -->
  <div
    class="flex items-baseline gap-2 px-0.5 pt-[30px] pb-3 text-[14.5px] text-ink-3 max-[900px]:pt-[22px] max-[900px]:pb-2.5"
  >
    <span>
      <b class="font-serif text-[17px] font-bold text-ink">{{ list.length }}</b>
      条留言
    </span>
    <span aria-hidden="true">·</span>
    <span>一般一周内回复</span>
  </div>

  <!-- 007: .card.gbcard > .gblist -->
  <div
    class="rounded-card border border-line bg-surface px-[22px] pt-1.5 pb-3 max-[900px]:px-4 max-[900px]:pb-2.5"
  >
    <div class="flex flex-col [&>*:first-child]:border-t-0">
      <CommentItem
        v-for="item in list"
        :key="item.id"
        :comment="item"
        variant="guestbook"
        time-right
        :show-actions="showActions"
        @like="emit('like', $event)"
        @reply="emit('reply', $event)"
      />
    </div>
  </div>
</template>
