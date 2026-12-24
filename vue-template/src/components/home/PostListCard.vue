<script setup lang="ts">
/**
 * 首页中栏 - 最新文章流
 * 007 参考：index.html 的 section.card.feed（feed__head + post 行 + pager）
 * 假数据：等接上文章分页接口后换成接口数据
 */
import { ref } from 'vue'

interface PostItem {
  id: number
  category: string
  date: string
  title: string
  desc: string
  tags: string[]
  authorName: string
  authorAvatarText: string
  views: string
  minutes: number
  cover: string
  num: string
}

const sortOptions = ['最新', '最热', '精选']
const activeSort = ref('最新')

const posts: PostItem[] = [
  {
    id: 1,
    category: '设计系统',
    date: '2026-03-12',
    title: '用 8 个 CSS 变量撑起一整套界面',
    desc: '颜色、圆角、间距、阴影、缓动，只要控制在八个变量以内，改版就不会失控。这里是我们那份设计变量的最终形态，以及每个变量被砍掉又加回来的理由。',
    tags: ['#CSS', '#变量', '#设计系统'],
    authorName: '林间',
    authorAvatarText: '林',
    views: '3.2k',
    minutes: 8,
    cover: 'cover-b',
    num: '01',
  },
  {
    id: 2,
    category: '阅读体验',
    date: '2026-03-09',
    title: '中文长文的行高、字距与最佳行长',
    desc: '16px 正文字号配 1.72 行高只是起点。真正决定阅读节奏的是每行 34–38 个汉字这个区间，以及段间距与行距之间那个不太好描述的比例。',
    tags: ['#排版', '#可读性', '#字体'],
    authorName: '沈迟',
    authorAvatarText: '沈',
    views: '2.7k',
    minutes: 11,
    cover: 'cover-c',
    num: '02',
  },
  {
    id: 3,
    category: '前端工程',
    date: '2026-03-05',
    title: '为什么我把目录从侧边栏挪进了正文',
    desc: '侧边目录看起来很专业，但它让正文的可用宽度少了 180px。改成段内锚点加一个浮动胶囊之后，移动端的跳出率降了 11%。',
    tags: ['#排版', '#组件'],
    authorName: '阿澈',
    authorAvatarText: '阿',
    views: '4.1k',
    minutes: 6,
    cover: 'cover-d',
    num: '03',
  },
  {
    id: 4,
    category: '复盘',
    date: '2026-02-28',
    title: '首页改版复盘：删掉 60% 的元素之后',
    desc: '一次没有增加任何新功能的改版，只是把东西一件一件拿走。数据上停留时长涨了 24%，而代码少了四百多行。',
    tags: ['#设计系统', '#性能'],
    authorName: '林间',
    authorAvatarText: '林',
    views: '6.8k',
    minutes: 9,
    cover: 'cover-e',
    num: '04',
  },
  {
    id: 5,
    category: '前端工程',
    date: '2026-02-21',
    title: '静态博客的搜索，可以不用后端',
    desc: '一个 40KB 的倒排索引、一次在 Worker 里跑的粗粒度分词、两百毫秒内出结果。附完整实现，以及三个我踩过的坑。',
    tags: ['#静态站', '#代码'],
    authorName: '沈迟',
    authorAvatarText: '沈',
    views: '1.9k',
    minutes: 14,
    cover: 'cover-f',
    num: '05',
  },
  {
    id: 6,
    category: '随笔',
    date: '2026-02-14',
    title: '写给三年后的自己：别再加动效了',
    desc: '每一个动效在当时都有理由。三年后再看，整个页面像在抽搐。这篇是一次克制的宣言，也是一份自用的检查清单。',
    tags: ['#动效', '#写作'],
    authorName: '阿澈',
    authorAvatarText: '阿',
    views: '9.5k',
    minutes: 5,
    cover: 'cover-a',
    num: '06',
  },
]

/* 分页（假数据：页码写死） */
const pagerItems: (number | 'gap')[] = [1, 2, 3, 'gap', 12]
const currentPage = ref(1)

/* 全部文章页（/posts）复用这张卡时覆盖两处文案：标题 + 右上角链接（默认是首页那份） */
withDefaults(
  defineProps<{
    title?: string
    more?: { text: string; to: string }
  }>(),
  {
    title: '最新文章',
    more: () => ({ text: '全部 128 篇', to: '/posts' }),
  },
)

function goTo(item: number | 'gap') {
  if (typeof item === 'number') currentPage.value = item
}

function step(delta: number) {
  const numbers = pagerItems.filter((item): item is number => typeof item === 'number')
  const index = numbers.indexOf(currentPage.value)
  const next = numbers[index + delta]
  if (next !== undefined) currentPage.value = next
}
</script>

<template>
  <section class="overflow-hidden rounded-card border border-line bg-surface">
    <!-- 面板头：标题 + 排序 + 全部 N 篇 -->
    <div class="flex items-center gap-2.5 border-b border-line px-6 py-4">
      <h2 class="font-serif text-[16px] font-semibold tracking-[-0.005em]">{{ title }}</h2>

      <div
        class="flex gap-0.5 rounded-ctl border border-line bg-surface-2 p-[3px]"
        role="tablist"
        aria-label="排序方式"
      >
        <button
          v-for="option in sortOptions"
          :key="option"
          type="button"
          role="tab"
          :aria-selected="activeSort === option"
          class="h-[27px] rounded-ctl px-3 text-sm transition-[background-color,color,box-shadow] duration-160"
          :class="
            activeSort === option
              ? 'bg-surface font-semibold text-ink shadow-card'
              : 'text-ink-3 hover:text-ink-2'
          "
          @click="activeSort = option"
        >
          {{ option }}
        </button>
      </div>

      <RouterLink
        :to="more.to"
        class="ml-auto inline-flex items-center gap-[5px] text-[14.5px] text-ink-3 transition-colors duration-160 hover:text-brand"
      >
        {{ more.text }}
        <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.5 6l6 6-6 6" />
        </svg>
      </RouterLink>
    </div>

    <!-- 文章行 -->
    <article
      v-for="post in posts"
      :key="post.id"
      class="group flex gap-[22px] border-b border-line px-6 py-[22px] transition-colors duration-160 last:border-b-0 hover:bg-surface-2 max-[900px]:gap-3.5 max-[900px]:p-[18px]"
    >
      <div class="flex min-w-0 flex-1 flex-col gap-[7px]">
        <!-- 分类 + 日期 + 标签（一篇文章多个标签） -->
        <div class="flex flex-wrap items-center gap-2 text-[13.5px] text-ink-4">
          <span
            class="inline-flex h-[26px] items-center rounded-tag bg-brand-soft px-2.5 text-[13.5px] font-medium tracking-[0.02em] text-ink"
          >
            {{ post.category }}
          </span>
          <span>{{ post.date }}</span>
          <span class="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <RouterLink
              v-for="tag in post.tags"
              :key="tag"
              to="/tags"
              class="transition-colors duration-160 hover:text-brand-ink"
            >
              {{ tag }}
            </RouterLink>
          </span>
        </div>

        <h3
          class="font-serif text-[18.5px] leading-[1.45] font-semibold tracking-[-0.008em] max-[900px]:text-[17.5px]"
        >
          <RouterLink
            :to="`/post/${post.id}`"
            class="transition-colors duration-160 group-hover:text-brand-ink"
          >
            {{ post.title }}
          </RouterLink>
        </h3>

        <p class="line-clamp-2 font-serif text-[15px] leading-[1.72] text-ink-2">
          {{ post.desc }}
        </p>

        <div class="mt-[3px] flex items-center gap-3.5 text-[14px] text-ink-3">
          <span class="inline-flex items-center gap-1.5">
            <span
              class="avatar-grad grid size-5 flex-none place-items-center rounded-full text-[9px] font-semibold"
            >
              {{ post.authorAvatarText }}
            </span>
            {{ post.authorName }}
          </span>
          <span class="inline-flex items-center gap-1">
            <svg class="i size-3.5" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.4 12S6 5.8 12 5.8 21.6 12 21.6 12 18 18.2 12 18.2 2.4 12 2.4 12z" />
              <circle cx="12" cy="12" r="2.7" />
            </svg>
            {{ post.views }}
          </span>
          <span class="inline-flex items-center gap-1">
            <svg class="i size-3.5" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="8.6" />
              <path d="M12 7.2V12l3.4 2" />
            </svg>
            {{ post.minutes }} 分钟
          </span>
        </div>
      </div>

      <!-- 缩略封面（纯 CSS）+ 序号 -->
      <div
        class="cover-art relative h-[92px] w-[132px] flex-none self-center rounded-inner transition-transform duration-[280ms] ease-soft group-hover:-translate-y-0.5 max-[900px]:h-[74px] max-[900px]:w-[96px]"
        :class="post.cover"
      >
        <span
          class="absolute bottom-2 left-3 font-serif text-[25px] font-bold tracking-[-0.03em] text-white/90"
        >
          {{ post.num }}
        </span>
      </div>
    </article>

    <!-- 分页 -->
    <nav class="flex items-center justify-center gap-1.5 border-t border-line p-5" aria-label="分页">
      <button
        type="button"
        aria-label="上一页"
        class="grid h-[33px] min-w-[33px] place-items-center rounded-ctl px-[9px] text-[14.5px] text-ink-2 transition-colors duration-160 hover:bg-surface-2 hover:text-ink"
        @click="step(-1)"
      >
        <svg class="i size-3.5 rotate-180" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.5 6l6 6-6 6" />
        </svg>
      </button>

      <template v-for="(item, index) in pagerItems" :key="index">
        <span v-if="item === 'gap'" class="px-0.5 text-ink-4" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          :aria-current="currentPage === item ? 'true' : undefined"
          class="h-[33px] min-w-[33px] rounded-ctl px-[9px] text-[14.5px] transition-colors duration-160"
          :class="
            currentPage === item
              ? 'bg-ink font-semibold text-on-solid'
              : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
          "
          @click="goTo(item)"
        >
          {{ item }}
        </button>
      </template>

      <button
        type="button"
        aria-label="下一页"
        class="grid h-[33px] min-w-[33px] place-items-center rounded-ctl px-[9px] text-[14.5px] text-ink-2 transition-colors duration-160 hover:bg-surface-2 hover:text-ink"
        @click="step(1)"
      >
        <svg class="i size-3.5" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.5 6l6 6-6 6" />
        </svg>
      </button>
    </nav>
  </section>
</template>
