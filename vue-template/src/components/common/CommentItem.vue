<script setup lang="ts">
/**
 * 单条评论 / 留言回复
 * 007 参考：post.html / moment.html / guestbook.html 的 .cmt
 *   （.cmt__body > .cmt__top（.cmt__name + .cmt__time）+ .cmt__text + .cmt__acts）
 * 楼中楼是 .cmt.cmt--reply。样式出自 style.css 第 19 节：上虚线分隔、头像 30px、正文 serif 15px/1.75
 * 复用在：文章详情评论、说说详情评论、留言板
 * 说明：头像渐变默认用 .avatar-grad；avatarTone（b/c）用半透明叠加层做深浅区别，暗色下也不会失衡
 */
import { computed } from 'vue'
import type { CommentItemData } from '@/types/comment'

const props = withDefaults(
  defineProps<{
    comment: CommentItemData
    /** 是否显示「回复」按钮 */
    canReply?: boolean
    /** 是否渲染点赞 / 回复那一行（007 留言列表的 .cmt 没有 .cmt__acts） */
    showActions?: boolean
    /** 时间靠右（007 .gblist .cmt__time / .mcomments .cmt__time 是 margin-left: auto） */
    timeRight?: boolean
    /** guestbook = 留言板变体（17px 上下间距 + 细竖线标层级，style.css 第 30 节） */
    variant?: 'default' | 'guestbook'
  }>(),
  { canReply: true, showActions: true, timeRight: false, variant: 'default' },
)

const emit = defineEmits<{
  like: [comment: CommentItemData]
  reply: [comment: CommentItemData]
}>()

/* 007 里不同评论的头像用不同深色渐变，这里用主题 token 拼一层半透明叠加 */
const toneClass = computed(() => {
  switch (props.comment.avatarTone) {
    case 'b':
      return 'bg-[linear-gradient(135deg,var(--color-hover),var(--color-scrim))]'
    case 'c':
      return 'bg-[linear-gradient(160deg,var(--color-ring),var(--color-scrim))]'
    default:
      return ''
  }
})

/* 007: .cmt —— 上虚线分隔；.gblist .cmt 上下间距 17px，默认 15px */
const rootClass = computed(() => [
  'flex gap-[11px] border-t border-dashed border-line',
  props.variant === 'guestbook' ? 'py-[17px]' : 'py-[15px]',
])

/* 007: .cmt--reply —— 评论里左缩进 41px（≤900 为 20px）；留言板是细竖线 + 缩进 26px/16px（≤900 为 14px/13px） */
const replyBoxClass = computed(() =>
  props.variant === 'guestbook'
    ? 'ml-[26px] border-l-2 border-line-2 pl-4 max-[900px]:ml-3.5 max-[900px]:pl-[13px]'
    : 'ml-[41px] max-[900px]:ml-5',
)
</script>

<template>
  <article :class="rootClass">
    <!-- 007: .avatar（30px 首字头像 + 渐变） -->
    <span
      class="avatar-grad relative grid size-[30px] flex-none place-items-center overflow-hidden rounded-full text-[13px] font-semibold"
    >
      <span v-if="toneClass" class="absolute inset-0" :class="toneClass" aria-hidden="true"></span>
      <span class="relative">{{ comment.avatarText }}</span>
    </span>

    <!-- 007: .cmt__body -->
    <div class="min-w-0 flex-1">
      <!-- 007: .cmt__top -->
      <div class="flex items-center gap-2">
        <span class="text-[14.5px] font-semibold">{{ comment.nickname }}</span>
        <span class="text-[13.5px] text-ink-4" :class="timeRight ? 'ml-auto' : ''">
          {{ comment.createdAt }}
        </span>
      </div>

      <!-- 007: .cmt__text（serif 15px / 行高 1.75 / ink-2） -->
      <p class="mt-[5px] font-serif text-[15px] leading-[1.75] text-ink-2">
        <span v-if="comment.replyToNickname" class="mr-1 text-ink-3">
          回复 @{{ comment.replyToNickname }}
        </span>
        {{ comment.content }}
      </p>

      <!-- 007: .cmt__acts（13.5px ink-4，图标 13px） -->
      <div v-if="showActions" class="mt-[7px] flex gap-3.5 text-[13.5px] text-ink-4">
        <button
          type="button"
          :aria-pressed="comment.liked ? 'true' : 'false'"
          aria-label="点赞"
          class="inline-flex items-center gap-1 transition-colors duration-160 hover:text-ink"
          :class="comment.liked ? 'text-ink' : ''"
          @click="emit('like', comment)"
        >
          <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M20.2 7a4.7 4.7 0 0 0-6.7 0L12 8.5 10.5 7a4.7 4.7 0 1 0-6.7 6.6L12 21l8.2-7.4A4.7 4.7 0 0 0 20.2 7z"
            />
          </svg>
          {{ comment.likes ?? 0 }}
        </button>
        <button
          v-if="canReply"
          type="button"
          class="inline-flex items-center gap-1 transition-colors duration-160 hover:text-ink"
          @click="emit('reply', comment)"
        >
          <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.6 11.8a8 8 0 0 1-11.5 7.2L4.2 20.4l1.4-4.6A8 8 0 1 1 20.6 11.8z" />
          </svg>
          回复
        </button>
      </div>
    </div>
  </article>

  <!-- 007: .cmt.cmt--reply —— 楼中楼（CommentItem 自引用递归，一层也够用） -->
  <div v-if="comment.replies?.length" :class="replyBoxClass">
    <CommentItem
      v-for="reply in comment.replies"
      :key="reply.id"
      :comment="reply"
      :can-reply="canReply"
      :show-actions="showActions"
      :time-right="timeRight"
      :variant="variant"
      @like="emit('like', $event)"
      @reply="emit('reply', $event)"
    />
  </div>
</template>
