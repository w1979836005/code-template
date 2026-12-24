<script setup lang="ts">
/**
 * 说说详情卡片
 * 007 参考：moment.html 的 article.card.mview
 *   （.mvhead 头像 + 名字 + 徽标 + @handle · 时间 / .mvbody 正文 / .moment__imgs 配图 / .mvacts 点赞数 + 评论数）
 * 样式出自 style.css 第 32 节：卡片内边距 22/24/20（≤560 为 18/16/16）、头像 42px（≤560 为 36px）、正文 serif 17px/1.9
 * 评论区交给 common/CommentSection（boxed 变体），所以这里只管卡片本身
 */
import { computed } from 'vue'

interface MomentDetailData {
  id: number
  content: string
  /** 配图：用 .cover-art cover-x 的纯 CSS 封面，传 'cover-a'..'cover-f' */
  images?: string[]
  /** 已格式化的时间，如「3 月 12 日 21:40」 */
  createdAt: string
  likes: number
  commentCount: number
  liked?: boolean
  /* 以下为 007 页面上有、接口不一定给的可选展示字段 */
  authorName?: string
  authorHandle?: string
  authorAvatarText?: string
  authorBadge?: string
}

const props = defineProps<{ moment: MomentDetailData }>()

const emit = defineEmits<{ like: [moment: MomentDetailData] }>()

const author = computed(() => ({
  name: props.moment.authorName ?? '林间',
  handle: props.moment.authorHandle ?? '@linjian',
  avatarText: props.moment.authorAvatarText ?? (props.moment.authorName ?? '林').slice(0, 1),
  badge: props.moment.authorBadge,
}))

/* 正文按换行拆段（007 里 .mvbody 是多个 <p>，段间距 12px） */
const paragraphs = computed(() =>
  props.moment.content.split('\n').filter((line) => line.trim().length > 0),
)

/* 007: .moment__imgs.is-1 / .is-2 / .is-3 —— 列数与高度三档 */
const images = computed(() => props.moment.images ?? [])
const imageCount = computed(() => images.value.length)
const imageGridClass = computed(() =>
  imageCount.value <= 1 ? 'grid-cols-1' : imageCount.value === 2 ? 'grid-cols-2' : 'grid-cols-3',
)
const imageHeightClass = computed(() =>
  imageCount.value <= 1
    ? 'h-[232px] max-[900px]:h-[190px]'
    : imageCount.value === 2
      ? 'h-[164px] max-[900px]:h-[130px]'
      : 'h-[126px] max-[900px]:h-[102px]',
)
</script>

<template>
  <!-- 007: article.card.mview -->
  <article
    class="rounded-card border border-line bg-surface px-6 pt-[22px] pb-5 max-[560px]:px-4 max-[560px]:pt-[18px] max-[560px]:pb-4"
  >
    <!-- 007: .mvhead（底部一条 1px 分隔线） -->
    <div class="flex items-center gap-2.5 border-b border-line pb-4">
      <span
        class="avatar-grad grid size-[42px] flex-none place-items-center rounded-full text-[17px] font-semibold max-[560px]:size-9 max-[560px]:text-[15px]"
      >
        {{ author.avatarText }}
      </span>
      <div class="min-w-0">
        <div class="flex items-center gap-1.5 text-[16px] font-semibold">
          {{ author.name }}
          <span
            v-if="author.badge"
            class="rounded-ctl bg-brand-soft px-1.5 py-px text-[11.5px] leading-[1.6] text-ink-2"
          >
            {{ author.badge }}
          </span>
        </div>
        <div class="mt-px text-[13.5px] text-ink-3">
          {{ author.handle }} · {{ moment.createdAt }}
        </div>
      </div>
    </div>

    <!-- 007: .mvbody（serif 17px / 1.9；≤560 为 16.5px） -->
    <div
      class="pt-[18px] pb-1 font-serif text-[17px] leading-[1.9] text-ink max-[560px]:text-[16.5px]"
    >
      <p v-for="(line, index) in paragraphs" :key="index" :class="index > 0 ? 'mt-3' : ''">
        {{ line }}
      </p>
    </div>

    <!-- 007: .moment__imgs（详情页是 margin-top: 14px） -->
    <div v-if="imageCount" class="mt-3.5 grid gap-2" :class="imageGridClass">
      <span
        v-for="(img, index) in images"
        :key="index"
        class="cover-art block rounded-inner transition-transform duration-300 ease-soft hover:scale-[1.015]"
        :class="[img, imageHeightClass]"
        aria-hidden="true"
      ></span>
    </div>

    <!-- 007: .mvacts（14px ink-3，图标 15px；已赞变 ink） -->
    <div class="flex items-center gap-[18px] pt-4 pb-1 text-[14px] text-ink-3">
      <button
        type="button"
        :aria-pressed="moment.liked ? 'true' : 'false'"
        class="inline-flex items-center gap-[5px] transition-colors duration-160 hover:text-ink"
        :class="moment.liked ? 'text-ink' : ''"
        @click="emit('like', moment)"
      >
        <svg class="i size-[15px]" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M20.2 7a4.7 4.7 0 0 0-6.7 0L12 8.5 10.5 7a4.7 4.7 0 1 0-6.7 6.6L12 21l8.2-7.4A4.7 4.7 0 0 0 20.2 7z"
          />
        </svg>
        {{ moment.likes }} 喜欢
      </button>

      <!-- 007 是 <a href="#cmt">，评论区根节点就是这个 id -->
      <a
        href="#cmt"
        class="inline-flex items-center gap-[5px] transition-colors duration-160 hover:text-ink"
      >
        <svg class="i size-[15px]" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.6 11.8a8 8 0 0 1-11.5 7.2L4.2 20.4l1.4-4.6A8 8 0 1 1 20.6 11.8z" />
        </svg>
        {{ moment.commentCount }} 评论
      </a>
    </div>
  </article>
</template>
