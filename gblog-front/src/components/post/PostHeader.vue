<script setup lang="ts">
/**
 * 文章详情 - 头部
 * 007 参考：post.html 的 .article__title / .article__meta / .article__actions / .article__cover
 * 结构：标题 / 元信息（头像 · 作者 · 日期 · 阅读时长 · 浏览）/ 收藏 + 分享 / 封面
 * 交互：收藏按钮切 aria-pressed 与文案（007: script.js 第 2 段，「收藏 / 已收藏」）
 * 说明：007 post.html 的 meta 行里没有分类，所以 categoryName 先留在 props 里不上屏
 */
import { ref } from 'vue'

interface PostHeaderData {
  title: string
  /** 分类名（007 的 post.html 不展示，留着给接口） */
  categoryName?: string
  /** 已格式化的日期，例如「2026 年 3 月 12 日」 */
  publishedAt: string
  readMinutes: number
  /** 已格式化的浏览量，例如「3.2k」 */
  viewCount: string
  authorName: string
  authorAvatarText: string
  /** 封面配色类（cover-a ~ cover-f，对应 007 的 cv-a ~ cv-f） */
  cover: string
}

defineProps<{ post: PostHeaderData }>()

const emit = defineEmits<{
  toggleFavorite: [favorited: boolean]
  share: []
}>()

/* 收藏只在详情页保留：先组件内自己切状态，同时把结果抛给外面（接收藏接口时改这里） */
const favorited = ref(false)

function onFavorite() {
  favorited.value = !favorited.value
  emit('toggleFavorite', favorited.value)
}
</script>

<template>
  <!-- 标题：衬线 33px，≤900 降到 25px（007: .article__title） -->
  <h1
    class="font-serif text-[33px] leading-[1.32] font-bold tracking-[-0.02em] max-[900px]:text-[25px]"
  >
    {{ post.title }}
  </h1>

  <!-- 元信息行：头像 · 作者 · 日期 · 阅读时长 · 浏览 + 右侧收藏 / 分享（007: .article__meta） -->
  <div class="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[14.5px] text-ink-3">
    <span
      class="avatar-grad grid size-6 flex-none place-items-center rounded-full text-[12px] font-semibold"
    >
      {{ post.authorAvatarText }}
    </span>
    <b class="font-medium text-ink-2">{{ post.authorName }}</b>
    <span class="text-ink-4" aria-hidden="true">·</span>
    <span class="whitespace-nowrap">{{ post.publishedAt }}</span>
    <span class="text-ink-4" aria-hidden="true">·</span>
    <span class="whitespace-nowrap">{{ post.readMinutes }} 分钟</span>
    <span class="text-ink-4" aria-hidden="true">·</span>
    <span class="whitespace-nowrap"
      ><svg class="i size-[13px] align-[-2px]" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2.4 12S6 5.8 12 5.8 21.6 12 21.6 12 18 18.2 12 18.2 2.4 12 2.4 12z" />
        <circle cx="12" cy="12" r="2.7" />
      </svg>
      {{ post.viewCount }}</span
    >

    <!-- 收藏 / 分享：007 里贴在 meta 行右侧，≤900 换行占满一行 -->
    <div class="ml-auto flex gap-[7px] max-[900px]:ml-0 max-[900px]:w-full">
      <button
        type="button"
        class="inline-flex h-[31px] items-center justify-center gap-1.5 rounded-ctl border border-line-2 bg-surface px-[13px] text-[14px] font-medium whitespace-nowrap text-ink-2 transition-[background-color,color,border-color,transform] duration-180 hover:border-ink-4 hover:text-ink active:scale-[0.975]"
        :aria-pressed="favorited"
        @click="onFavorite"
      >
        <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.2 3.6h11.6v16.8L12 16.4l-5.8 4z" />
        </svg>
        {{ favorited ? '已收藏' : '收藏' }}
      </button>
      <button
        type="button"
        class="inline-flex h-[31px] items-center justify-center gap-1.5 rounded-ctl border border-line-2 bg-surface px-[13px] text-[14px] font-medium whitespace-nowrap text-ink-2 transition-[background-color,color,border-color,transform] duration-180 hover:border-ink-4 hover:text-ink active:scale-[0.975]"
        @click="emit('share')"
      >
        <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.5 12h14" />
          <path d="M13 6.5l5.5 5.5L13 17.5" />
        </svg>
        分享
      </button>
    </div>
  </div>

  <!-- 封面：纯 CSS 封面块（007: .article__cover cover cv-x；项目里用 .cover-art / .cover-x） -->
  <div
    class="cover-art mt-[3px] h-[288px] rounded-inner max-[900px]:h-[168px]"
    :class="post.cover"
    role="img"
    aria-label="文章配图"
  ></div>
</template>
