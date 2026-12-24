<script setup lang="ts">
/**
 * 评论区（标题 + 数量 + 评论列表 + 输入框）
 * 007 参考：
 * - post.html 的 section.comments（padding 4/32/30 + 上边框，头部「评论 · 4 条」，表单在列表前）
 * - moment.html 的 section.card.mcomments#cmt（卡片外壳，头部右侧「去留言板」，表单在列表后）
 * 交互：照 007 script.js 第 8 节 —— 空内容不提交、提交后按钮变「已发布」并禁用 2.2s、点赞切换 aria-pressed 并 ±1
 * 说明：接口已和文章详情页（PostView）约好，props / emits 不要改名
 * 假数据：评论由父组件传入，新评论本地插入顶层（等接上评论接口后以接口返回为准）
 */
import { computed, ref, watch } from 'vue'
import CommentItem from '@/components/common/CommentItem.vue'
import type { CommentItemData } from '@/types/comment'

const props = withDefaults(
  defineProps<{
    /** 头部标题：007 文章页是「评论」，说说详情页直接写「3 条评论」 */
    title?: string
    /** 右侧「N 条」；不传则用 comments.length */
    count?: number
    comments?: CommentItemData[]
    placeholder?: string
    /** true = 卡片外壳（007 .card.mcomments，说说详情用） */
    boxed?: boolean
    /** 头部右侧链接（007 说说详情的「去留言板」→ /guestbook） */
    headerLink?: { text: string; to: string }
    /** true 表单在列表前（007 文章详情）；false 表单在列表后（007 说说详情） */
    formFirst?: boolean
    showForm?: boolean
  }>(),
  {
    title: '评论',
    comments: () => [],
    placeholder: '说点什么…（演示页面，不会真的提交）',
    boxed: false,
    formFirst: true,
    showForm: true,
  },
)

const emit = defineEmits<{
  submit: [content: string, replyTo?: CommentItemData]
  like: [comment: CommentItemData]
}>()

/** 本地维护一份拷贝：点赞 / 新评论都要立刻有反馈，同时也照常 emit 给父组件 */
function cloneComment(item: CommentItemData): CommentItemData {
  return { ...item, replies: item.replies?.map(cloneComment) }
}

const list = ref<CommentItemData[]>(props.comments.map(cloneComment))
watch(
  () => props.comments,
  (next) => {
    list.value = next.map(cloneComment)
  },
)

const total = computed(() => props.count ?? list.value.length)
/** 007 说说详情把数量写进标题（「3 条评论」），这时不再重复渲染「N 条」 */
const showCount = computed(() => props.count !== undefined || !/\d+\s*条/.test(props.title))

const draft = ref('')
const replyTo = ref<CommentItemData | null>(null)
const textareaEl = ref<HTMLTextAreaElement | null>(null)
const posting = ref(false)
let localSeq = 0

/* 007: .comments（在文章卡片内，padding 4/32/30 + 上边框） / .card.mcomments（卡片外壳，padding 2/24/24） */
const sectionClass = computed(() =>
  props.boxed
    ? 'mt-[18px] rounded-card border border-line bg-surface px-6 pt-0.5 pb-6 max-[560px]:px-4 max-[560px]:pb-[18px]'
    : 'mt-[22px] border-t border-line px-8 pt-1 pb-[30px] max-[900px]:px-[18px] max-[900px]:pt-0 max-[900px]:pb-6',
)

/* 007: .comments__head（padding 20/0/14）—— mcomments 里额外加一条下边框；.cmt-form 默认下间距 6px、mcomments 里是上间距 16px */
const headClass = computed(() => (props.boxed ? 'mb-1 border-b border-line' : ''))
const formClass = computed(() => (props.boxed ? 'mt-4' : 'mb-1.5'))

/* 表单在前 / 在后，两种顺序（不重复写两遍表单） */
const parts = computed<Array<'form' | 'list'>>(() =>
  props.formFirst ? ['form', 'list'] : ['list', 'form'],
)

function handleSubmit() {
  const content = draft.value.trim()
  if (!content) {
    textareaEl.value?.focus()
    return
  }

  const target = replyTo.value ?? undefined
  emit('submit', content, target)

  /* 本地插入一条（顶层），等接上评论接口后换成接口返回 */
  list.value.unshift({
    id: 10_000 + ++localSeq,
    nickname: '我',
    avatarText: '我',
    createdAt: '刚刚',
    content,
    replyToNickname: target?.nickname,
    likes: 0,
    liked: false,
  })
  draft.value = ''
  replyTo.value = null

  /* 007 script.js：按钮短时间变成「已发布」并禁用 */
  posting.value = true
  window.setTimeout(() => {
    posting.value = false
  }, 2200)
}

function toggleLike(comment: CommentItemData) {
  const next = !comment.liked
  comment.liked = next
  comment.likes = Math.max((comment.likes ?? 0) + (next ? 1 : -1), 0)
  emit('like', comment)
}

function startReply(comment: CommentItemData) {
  replyTo.value = comment
  textareaEl.value?.focus()
}
</script>

<template>
  <section id="cmt" :class="sectionClass">
    <!-- 007: .comments__head（h2 serif 16px + 数量 14px ink-4） -->
    <div class="flex items-baseline gap-2 pt-5 pb-3.5" :class="headClass">
      <h2 class="font-serif text-[16px] font-bold">{{ title }}</h2>
      <span v-if="showCount" class="text-[14px] text-ink-4">{{ total }} 条</span>
      <RouterLink
        v-if="headerLink"
        :to="headerLink.to"
        class="text-ink transition-colors duration-160 hover:text-ink-3"
      >
        {{ headerLink.text }}
      </RouterLink>
    </div>

    <template v-for="part in parts" :key="part">
      <!-- 007: .cmt-form（textarea min-height 78px + 右下角「发表」深色按钮；≤900 收成上下排列） -->
      <form
        v-if="part === 'form' && showForm"
        class="flex gap-2.5 max-[900px]:flex-col"
        :class="formClass"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <!-- 回复提示（007 没有这块，点「回复」后出现） -->
          <div v-if="replyTo" class="flex items-center gap-2 text-[13.5px] text-ink-3">
            <span>回复 @{{ replyTo.nickname }}</span>
            <button
              type="button"
              class="text-ink-4 transition-colors duration-160 hover:text-ink"
              @click="replyTo = null"
            >
              取消
            </button>
          </div>

          <textarea
            ref="textareaEl"
            v-model="draft"
            :placeholder="placeholder"
            aria-label="写下你的评论"
            class="min-h-[78px] w-full resize-y rounded-inner border border-line-2 bg-surface px-[13px] py-[11px] text-[15px] leading-[1.7] text-ink outline-none transition-[border-color,box-shadow] duration-160 ease-soft placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
          ></textarea>
        </div>

        <button
          type="submit"
          :disabled="posting"
          class="inline-flex h-[34px] items-center justify-center gap-1.5 self-end rounded-ctl bg-ink px-4 text-[15px] font-medium whitespace-nowrap text-on-solid transition-[background-color,transform] duration-180 ease-soft hover:bg-brand-ink active:scale-[0.975] disabled:opacity-70 max-[900px]:self-start"
        >
          {{ posting ? '已发布' : '发表' }}
        </button>
      </form>

      <!-- 007: 评论列表（.cmt-list / .comments > .cmt，第一条不留分隔线） -->
      <div
        v-else-if="part === 'list'"
        class="flex flex-col [&>*:first-child]:border-t-0"
        :class="boxed ? '[&>*:first-child]:pt-2.5' : ''"
      >
        <CommentItem
          v-for="comment in list"
          :key="comment.id"
          :comment="comment"
          @like="toggleLike"
          @reply="startReply"
        />
      </div>
    </template>
  </section>
</template>
