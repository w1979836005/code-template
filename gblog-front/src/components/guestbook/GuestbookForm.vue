<script setup lang="ts">
/**
 * 留言表单
 * 007 参考：guestbook.html 的 form.gbform.card（.gbform__row 昵称 + 邮箱 / textarea / .gbform__foot 发表留言 + 提示「不必登录，邮箱只用于回信」）
 * 样式出自 style.css 第 22、30 节：卡片内边距 22px、输入框高 44px、textarea min-height 112px、聚焦 ring
 * 交互：照 007 script.js 第 10 节 —— 内容为空就聚焦 textarea 不提交；提交后按钮变「已发表」并禁用 2.2s
 * 未登录也能留言：emit('submit', { nickname, email, content })
 */
import { ref } from 'vue'
import type { CommentItemData } from '@/types/comment'

defineProps<{
  /** 正在回复哪条留言（可选）：有值时在内容框上方提示「回复 @昵称」 */
  replyTo?: CommentItemData | null
}>()

const emit = defineEmits<{
  submit: [payload: { nickname: string; email: string; content: string }]
  /** 取消「回复 @昵称」（007 没有，配合 replyTo 用） */
  cancelReply: []
}>()

const nickname = ref('')
const email = ref('')
const content = ref('')
const posting = ref(false)
/* 007 script.js 提交后会把 placeholder 换成这句 */
const placeholder = ref('写点什么…')
const textareaEl = ref<HTMLTextAreaElement | null>(null)

const fieldClass =
  'w-full rounded-inner border border-line-2 bg-surface px-3 py-2.5 text-[15px] leading-[1.7] text-ink outline-none transition-[border-color,box-shadow] duration-160 ease-soft placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]'

function handleSubmit() {
  const text = content.value.trim()
  if (!text) {
    textareaEl.value?.focus()
    return
  }

  emit('submit', {
    nickname: nickname.value.trim(),
    email: email.value.trim(),
    content: text,
  })

  content.value = ''
  placeholder.value = '演示页面，留言不会真的保存'
  posting.value = true
  window.setTimeout(() => {
    posting.value = false
  }, 2200)
}
</script>

<template>
  <!-- 007: form.gbform.card -->
  <form
    class="flex flex-col gap-3 rounded-card border border-line bg-surface p-[22px] max-[900px]:p-[18px]"
    novalidate
    @submit.prevent="handleSubmit"
  >
    <!-- 007: .gbform__row（两列，≤900 收成单列） -->
    <div class="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
      <input
        v-model="nickname"
        type="text"
        placeholder="怎么称呼你"
        aria-label="称呼"
        :class="[fieldClass, 'h-11']"
      />
      <input
        v-model="email"
        type="email"
        placeholder="邮箱（不会公开）"
        aria-label="邮箱"
        :class="[fieldClass, 'h-11']"
      />
    </div>

    <!-- 回复提示（007 没有这块，父组件传了 replyTo 才出现） -->
    <p v-if="replyTo" class="flex items-center gap-2 text-[13.5px] text-ink-3">
      <span>回复 @{{ replyTo.nickname }}</span>
      <button
        type="button"
        class="text-ink-4 transition-colors duration-160 hover:text-ink"
        @click="emit('cancelReply')"
      >
        取消
      </button>
    </p>

    <textarea
      ref="textareaEl"
      v-model="content"
      :placeholder="placeholder"
      aria-label="留言内容"
      :class="[fieldClass, 'min-h-[112px] resize-y']"
    ></textarea>

    <!-- 007: .gbform__foot -->
    <div class="flex items-center gap-3.5 max-[900px]:flex-wrap max-[900px]:gap-2.5">
      <button
        type="submit"
        :disabled="posting"
        class="inline-flex h-[34px] items-center justify-center gap-1.5 rounded-ctl bg-ink px-4 text-[15px] font-medium whitespace-nowrap text-on-solid transition-[background-color,transform] duration-180 ease-soft hover:bg-brand-ink active:scale-[0.975] disabled:opacity-70"
      >
        {{ posting ? '已发表' : '发表留言' }}
      </button>
      <span class="text-[13.5px] text-ink-3">不必登录，邮箱只用于回信</span>
    </div>
  </form>
</template>
