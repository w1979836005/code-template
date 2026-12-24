<script setup lang="ts">
/**
 * 说说列表项
 * 007 参考：shuoshuo.html 的 .moments > article.moment
 *   （.moment__dot 时间轴圆点 + .moment__time 右对齐日期 + .moment__body：.moment__who 作者行 / 正文 /
 *     .moment__imgs 配图 / .moment__foot 时间 + 点赞 + 评论数），引用样式是 .moment--quote
 * 样式出自 style.css 第 22、28、29、32 节：日期栏 84px、圆点 left 90px、配图三档尺寸（is-1 / is-2 / is-3）
 * 交互：007 script.js 第 18 节 —— 整条可点进详情（拖选文字时不跳），内部按钮 / 链接各干各的
 * 时间轴竖线画在父容器（MomentListView 的 .moments::before）上，所以这里只画圆点
 */
import { computed } from 'vue'
import { useRouter } from 'vue-router'

interface MomentItemData {
  id: number
  content: string
  /** 配图：用 .cover-art cover-x 的纯 CSS 封面，传 'cover-a'..'cover-f' */
  images?: string[]
  /** 已格式化的时间，如「3 月 12 日 21:40」（日期 / 时间会被拆到 .moment__time 和 .moment__foot） */
  createdAt: string
  likes: number
  commentCount: number
  liked?: boolean
  isQuote?: boolean
  quoteFrom?: string
  /* 以下为 007 页面上有、接口不一定给的可选展示字段 */
  authorName?: string
  authorHandle?: string
  authorAvatarText?: string
  /** 007 的 .moment__badge，站长那条是「站长」 */
  authorBadge?: string
  /** 007 日期下面那行星期，如「周四」 */
  weekday?: string
  /** 显式指定日期栏文本（默认从 createdAt 里拆） */
  dateLabel?: string
  /** 显式指定底部时间文本（默认从 createdAt 里拆） */
  timeText?: string
}

const props = defineProps<{ moment: MomentItemData }>()

const emit = defineEmits<{ like: [moment: MomentItemData] }>()

const router = useRouter()

/* createdAt 形如「3 月 12 日 21:40」，拆成日期栏 + 底部时间；显式传了 dateLabel / timeText 就用传进来的 */
const dateText = computed(
  () => props.moment.dateLabel ?? props.moment.createdAt.replace(/\s*\d{1,2}:\d{2}\s*$/, ''),
)
const timeText = computed(
  () => props.moment.timeText ?? /\d{1,2}:\d{2}/.exec(props.moment.createdAt)?.[0] ?? '',
)

const author = computed(() => ({
  name: props.moment.authorName ?? '林间',
  handle: props.moment.authorHandle ?? '@linjian',
  avatarText: props.moment.authorAvatarText ?? (props.moment.authorName ?? '林').slice(0, 1),
  badge: props.moment.authorBadge,
}))

/* 正文按换行拆段（007 里多段是用多个 <p>，段间距 0.7em） */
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

/** 整条可点进详情：内部 a / button、以及拖选文字时不跳（007 script.js 同款判断） */
function openDetail(event: Event) {
  const target = event.target as HTMLElement | null
  if (target?.closest('a, button')) return
  const selection = window.getSelection()
  if (selection && String(selection).length) return
  router.push(`/moment/${props.moment.id}`)
}
</script>

<template>
  <article
    class="group relative flex cursor-pointer gap-[26px] pb-[30px] max-[900px]:flex-col max-[900px]:gap-1.5 max-[900px]:pl-[26px]"
    role="link"
    tabindex="0"
    aria-label="查看这条说说的详情"
    @click="openDetail"
    @keydown.enter.prevent="openDetail"
    @keydown.space.prevent="openDetail"
  >
    <!-- 007: .moment__dot（left 90px / top 8px，≤900 收成 left 6px / top 6px） -->
    <span
      class="absolute top-2 left-[90px] size-[7px] rounded-full bg-ink-3 transition-[transform,background-color] duration-300 ease-soft group-hover:scale-[1.4] group-hover:bg-ink max-[900px]:top-1.5 max-[900px]:left-1.5"
      aria-hidden="true"
    ></span>

    <!-- 007: .moment__time（宽 84px、右对齐；≤900 变成一行：日期加粗 + 星期） -->
    <div
      class="w-[84px] flex-none pt-[3px] text-right text-[13.5px] text-ink-4 max-[900px]:flex max-[900px]:w-auto max-[900px]:items-baseline max-[900px]:gap-2 max-[900px]:text-left"
    >
      <b
        class="mb-0.5 block text-[16px] font-semibold tracking-[-0.012em] text-ink max-[900px]:mb-0 max-[900px]:inline max-[900px]:text-[14.5px]"
      >
        {{ dateText }}
      </b>
      <span>{{ moment.weekday ?? '' }}</span>
    </div>

    <!-- 007: .moment__body -->
    <div class="min-w-0 flex-1 pl-3.5 max-[900px]:pl-0">
      <!-- 007: .moment__who（24px 头像 + 名字 + @handle + 徽标） -->
      <div class="mb-[7px] flex items-center gap-[7px]">
        <span
          class="avatar-grad grid size-6 flex-none place-items-center rounded-full text-[11.5px] font-semibold"
        >
          {{ author.avatarText }}
        </span>
        <b class="text-[14.5px] font-semibold text-ink">{{ author.name }}</b>
        <span class="text-[13px] text-ink-4">{{ author.handle }}</span>
        <span
          v-if="author.badge"
          class="rounded-ctl bg-brand-soft px-1.5 py-px text-[11.5px] leading-[1.6] text-ink-2"
        >
          {{ author.badge }}
        </span>
      </div>

      <!-- 正文：007 .moment__body p 是 serif 16.5px / 1.88；.moment--quote 是 19px / 1.72 / 500 -->
      <p
        v-for="(line, index) in paragraphs"
        :key="index"
        class="font-serif text-ink"
        :class="[
          moment.isQuote
            ? 'text-[19px] leading-[1.72] font-medium'
            : 'text-[16.5px] leading-[1.88]',
          index > 0 ? 'mt-[0.7em]' : '',
        ]"
      >
        {{ line }}
      </p>
      <!-- 引用出处（可选字段，007 的引用说说只有正文、没有出处） -->
      <p v-if="moment.isQuote && moment.quoteFrom" class="mt-2 text-[13.5px] text-ink-4">
        — {{ moment.quoteFrom }}
      </p>

      <!-- 007: .moment__imgs（.cover-art + cover-x 纯 CSS 配图，hover 轻微放大） -->
      <div v-if="imageCount" class="mt-[11px] grid gap-2" :class="imageGridClass">
        <span
          v-for="(img, index) in images"
          :key="index"
          class="cover-art block rounded-inner transition-transform duration-300 ease-soft hover:scale-[1.015]"
          :class="[img, imageHeightClass]"
          aria-hidden="true"
        ></span>
      </div>

      <!-- 007: .moment__foot（底部时间 + 点赞 + 「N 评论」跳详情） -->
      <div class="mt-[11px] flex items-center gap-3.5 text-[13.5px] text-ink-4">
        <span v-if="timeText">{{ timeText }}</span>

        <button
          type="button"
          :aria-pressed="moment.liked ? 'true' : 'false'"
          aria-label="喜欢"
          class="inline-flex items-center gap-1 transition-colors duration-160 hover:text-ink"
          :class="moment.liked ? 'text-ink' : ''"
          @click.stop="emit('like', moment)"
        >
          <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M20.2 7a4.7 4.7 0 0 0-6.7 0L12 8.5 10.5 7a4.7 4.7 0 1 0-6.7 6.6L12 21l8.2-7.4A4.7 4.7 0 0 0 20.2 7z"
            />
          </svg>
          {{ moment.likes }}
        </button>

        <RouterLink
          :to="`/moment/${moment.id}`"
          class="inline-flex items-center gap-1 transition-colors duration-160 hover:text-ink"
          aria-label="查看详情与评论"
          @click.stop
        >
          <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.6 11.8a8 8 0 0 1-11.5 7.2L4.2 20.4l1.4-4.6A8 8 0 1 1 20.6 11.8z" />
          </svg>
          {{ moment.commentCount }}
        </RouterLink>
      </div>
    </div>
  </article>
</template>
