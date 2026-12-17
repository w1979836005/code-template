<script setup lang="ts">
/**
 * 全局头部
 * 007 参考：index.html 的 div.notice（顶部公告条）+ header.head（主导航 / 搜索 / 主题切换 / 登录 / 阅读进度条）
 * 响应式：≤900 时页头收成一行（logo + 汉堡），导航 / 搜索 / 主题 / 登录都收进左侧抽屉（007 script.js 第 36 段）
 * 说明：进度条只在文章页出现（007 里靠 .article 是否存在判断），文章页还没实现，所以现在它一直是 0 宽
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const THEME_KEY = 'gblog-theme'

const route = useRoute()
const router = useRouter()

const navs = [
  { label: '首页', to: '/' },
  { label: '归档', to: '/archive' },
  { label: '分类', to: '/categories' },
  { label: '标签', to: '/tags' },
  { label: '说说', to: '/moments' },
  { label: '留言', to: '/guestbook' },
  { label: '友链', to: '/links' },
]

/* 导航高亮沿用 007 的分组：posts/post 归「归档」，category 归「分类」，tag 归「标签」，moment 归「说说」 */
const navGroups: Record<string, string[]> = {
  '/': ['/'],
  '/archive': ['/archive', '/posts', '/post'],
  '/categories': ['/categories', '/category'],
  '/tags': ['/tags', '/tag'],
  '/moments': ['/moments', '/moment'],
  '/guestbook': ['/guestbook'],
  '/links': ['/links'],
}

function isCurrent(to: string) {
  const prefixes = navGroups[to] ?? [to]
  return prefixes.some((prefix) =>
    prefix === '/'
      ? route.path === '/'
      : route.path === prefix || route.path.startsWith(`${prefix}/`),
  )
}

/* ---- 主题：localStorage 优先，其次跟随系统（与 007 用同一把 key） ---- */
const theme = ref<'light' | 'dark'>('light')

function applyTheme(next: 'light' | 'dark') {
  theme.value = next
  document.documentElement.setAttribute('data-theme', next)
}

function initTheme() {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(THEME_KEY)
  } catch {
    saved = null
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  applyTheme(saved === 'dark' || (saved !== 'light' && prefersDark) ? 'dark' : 'light')
}

function toggleTheme() {
  const next = theme.value === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    /* 隐私模式写不了 localStorage，忽略 */
  }
}

/* ---- 手机端抽屉 ---- */
const drawerOpen = ref(false)

function openDrawer() {
  drawerOpen.value = true
}

function closeDrawer() {
  drawerOpen.value = false
}

function goFromDrawer(to: string) {
  closeDrawer()
  router.push(to)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && drawerOpen.value) closeDrawer()
}

watch(drawerOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

watch(
  () => route.path,
  () => closeDrawer(),
)

/* ---- 阅读进度条（007 的 script.js 第 6 段） ---- */
const progress = ref(0)
let rafPending = false

function paintProgress() {
  const root = document.documentElement
  const total = root.scrollHeight - window.innerHeight
  const ratio = total > 0 ? window.scrollY / total : 0
  progress.value = Math.min(Math.max(ratio, 0), 1) * 100
  rafPending = false
}

function onScroll() {
  if (!document.querySelector('.article')) return
  if (rafPending) return
  rafPending = true
  window.requestAnimationFrame(paintProgress)
}

/* ---- 顶部搜索：007 跳到 search.html，这里跳 /search?q= ---- */
const keyword = ref('')

/* 搜索框右侧的快捷键提示（007 的 script.js 按平台注入 ⌘K / Ctrl K） */
const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || '')
const combo = isMac ? '⌘K' : 'Ctrl K'

function onSearch() {
  const q = keyword.value.trim()
  if (!q) return
  router.push({ path: '/search', query: { q } })
}

onMounted(() => {
  initTheme()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <!-- contents：本层不生成盒子，页面头部的 <header> 直接成为外层 flex 容器的子项，
       这样它的 sticky 包含块是整页高度，滚很远也能吸住（不会跟着滚走） -->
  <div id="globalHeader" class="contents">
    <!-- 顶部公告条（≤560 整条隐藏） -->
    <div class="notice-bar max-[560px]:hidden">
      <div
        class="mx-auto flex h-11 w-full max-w-[1240px] items-center gap-2.5 px-6 max-[900px]:px-4"
      >
        <span
          class="inline-flex flex-none items-center gap-1.5 font-semibold tracking-[0.04em] whitespace-nowrap"
        >
          <svg class="i size-3.5" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3.2l1.9 5.4 5.4 1.9-5.4 1.9L12 17.8l-1.9-5.4L4.7 10.5l5.4-1.9z" />
          </svg>
          <span>gblog</span>
        </span>

        <span class="notice-bar__text overflow-hidden text-[14.5px] text-ellipsis whitespace-nowrap">
          慢一点写，慢一点读 —— 关于设计、前端与阅读体验的长期记录。
        </span>

        <RouterLink
          to="/archive"
          class="notice-bar__cta ml-auto inline-flex h-[27px] flex-none items-center gap-1 rounded-ctl px-[13px] text-sm whitespace-nowrap transition-colors duration-180"
        >
          开始阅读
          <svg class="i size-3" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 6l6 6-6 6" />
          </svg>
        </RouterLink>
      </div>
    </div>

    <!-- 主导航（吸顶） -->
    <header class="sticky top-0 z-50 border-b border-line-2 bg-bg">
      <div
        class="mx-auto flex h-16 w-full max-w-[1240px] items-center gap-[22px] px-6 max-[900px]:h-14 max-[900px]:flex-nowrap max-[900px]:gap-3 max-[900px]:px-4"
      >
        <!-- logo -->
        <RouterLink to="/" class="inline-flex flex-none items-center gap-2">
          <svg class="logo-mark size-[22px] flex-none" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1.6l2.5 7.9 7.9 2.5-7.9 2.5L12 22.4l-2.5-7.9L1.6 12l7.9-2.5z" />
            <circle cx="12" cy="12" r="2.6" opacity=".9" />
          </svg>
          <span class="text-[18px] font-bold tracking-[-0.01em]">gblog</span>
        </RouterLink>

        <!-- 7 个导航项（≤900 收进抽屉） -->
        <nav class="flex items-center gap-0.5 max-[900px]:hidden" aria-label="主导航">
          <RouterLink
            v-for="nav in navs"
            :key="nav.to"
            :to="nav.to"
            :aria-current="isCurrent(nav.to) ? 'page' : undefined"
            class="relative rounded-[8px] px-3 py-1.5 text-[15px] text-ink-2 transition-colors duration-180 hover:bg-hover hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-[11px] aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-[2px] aria-[current=page]:after:bg-brand aria-[current=page]:after:content-['']"
          >
            {{ nav.label }}
          </RouterLink>
        </nav>

        <!-- 搜索胶囊（≤900 收进抽屉） -->
        <form
          class="ml-auto flex h-[37px] w-[196px] items-center gap-[7px] rounded-ctl border border-transparent bg-field px-[14px] transition-[background-color,border-color] duration-180 focus-within:border-brand-line focus-within:bg-surface focus-within:shadow-[0_0_0_3px_var(--color-ring)] max-[900px]:hidden"
          role="search"
          @submit.prevent="onSearch"
        >
          <svg class="i size-[15px] text-ink-3" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.6" />
            <path d="M20.2 20.2l-4.4-4.4" />
          </svg>
          <input
            v-model="keyword"
            type="search"
            name="q"
            placeholder="搜索…"
            aria-label="搜索文章"
            class="min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-0 placeholder:text-ink-3"
          />
          <kbd
            class="flex-none rounded-[5px] border border-line-2 bg-surface px-[5px] py-[3px] text-[11.5px] leading-none tracking-[0.02em] text-ink-4 max-[900px]:hidden"
          >
            {{ combo }}
          </kbd>
        </form>

        <!-- 主题切换 + 登录 + 汉堡（≤900 只留汉堡） -->
        <div class="ml-0.5 flex flex-none items-center gap-1.5 max-[900px]:ml-auto max-[900px]:gap-0">
          <button
            type="button"
            :aria-pressed="theme === 'dark'"
            :aria-label="theme === 'dark' ? '切换到日间模式' : '切换到夜间模式'"
            :title="theme === 'dark' ? '切换到日间模式' : '切换到夜间模式'"
            class="grid size-[34px] place-items-center rounded-ctl text-ink-2 transition-colors duration-180 hover:bg-hover hover:text-ink max-[900px]:hidden"
            @click="toggleTheme"
          >
            <svg class="i size-[17px]" viewBox="0 0 24 24" aria-hidden="true">
              <template v-if="theme === 'dark'">
                <circle cx="12" cy="12" r="4.2" />
                <path d="M12 2.6v2.1" />
                <path d="M12 19.3v2.1" />
                <path d="M2.6 12h2.1" />
                <path d="M19.3 12h2.1" />
                <path d="M5.4 5.4l1.5 1.5" />
                <path d="M17.1 17.1l1.5 1.5" />
                <path d="M18.6 5.4l-1.5 1.5" />
                <path d="M6.9 17.1l-1.5 1.5" />
              </template>
              <path v-else d="M20.4 14.4A8.4 8.4 0 0 1 9.6 3.6a8.6 8.6 0 1 0 10.8 10.8z" />
            </svg>
          </button>

          <RouterLink
            to="/login"
            class="inline-flex h-[31px] items-center rounded-ctl border border-line-2 bg-surface px-[13px] text-[14.5px] font-medium text-brand transition-colors duration-180 hover:border-ink-4 hover:text-ink max-[900px]:hidden"
          >
            登录
          </RouterLink>

          <button
            type="button"
            class="hidden size-9 place-items-center rounded-ctl text-ink-2 transition-colors duration-180 hover:bg-hover hover:text-ink max-[900px]:inline-flex max-[900px]:-mr-1.5"
            aria-label="打开导航菜单"
            aria-controls="gblogDrawer"
            :aria-expanded="drawerOpen"
            @click="openDrawer"
          >
            <svg class="i size-[17px]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 阅读进度条 -->
      <div
        class="absolute -bottom-px left-0 h-0.5 rounded-r-[2px] bg-ink transition-[width] duration-[80ms] ease-linear"
        :style="{ width: `${progress}%` }"
        aria-hidden="true"
      ></div>
    </header>

    <!-- 手机端抽屉（007: script.js 第 36 段） -->
    <div
      class="fixed inset-0 z-[220] transition-opacity duration-200"
      :class="drawerOpen ? 'opacity-100' : 'pointer-events-none opacity-0'"
      :aria-hidden="!drawerOpen"
    >
      <div class="absolute inset-0 bg-scrim" @click="closeDrawer"></div>

      <div
        class="absolute top-0 bottom-0 left-0 flex w-[min(304px,84vw)] flex-col border-r border-line-2 bg-surface shadow-pop transition-transform duration-[220ms] ease-soft"
        :class="drawerOpen ? 'translate-x-0' : '-translate-x-full'"
        id="gblogDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="站点导航"
        tabindex="-1"
      >
        <!-- 抽屉头：logo + 关闭 -->
        <div class="flex h-[58px] items-center justify-between gap-2.5 border-b border-line pr-2.5 pl-[18px]">
          <span class="inline-flex items-center gap-2" aria-hidden="true">
            <svg class="logo-mark size-[22px] flex-none" viewBox="0 0 24 24">
              <path d="M12 1.6l2.5 7.9 7.9 2.5-7.9 2.5L12 22.4l-2.5-7.9L1.6 12l7.9-2.5z" />
              <circle cx="12" cy="12" r="2.6" opacity=".9" />
            </svg>
            <span class="text-[18px] font-bold tracking-[-0.01em]">gblog</span>
          </span>
          <button
            type="button"
            aria-label="关闭菜单"
            class="grid size-[34px] place-items-center rounded-full text-ink-3 transition-colors duration-160 hover:bg-hover hover:text-ink"
            @click="closeDrawer"
          >
            <svg class="i size-[15px]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          </button>
        </div>

        <!-- 抽屉里的搜索入口 -->
        <button
          type="button"
          class="mx-3 mt-3 mb-1 flex h-10 items-center gap-2 rounded-inner bg-field px-[13px] text-left text-[14.5px] text-ink-3"
          @click="goFromDrawer('/search')"
        >
          <svg class="i size-[15px]" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.6" />
            <path d="M20.2 20.2l-4.4-4.4" />
          </svg>
          搜索全站
        </button>

        <!-- 抽屉导航 -->
        <nav class="flex-1 overflow-y-auto p-2" aria-label="站点导航">
          <RouterLink
            v-for="nav in navs"
            :key="nav.to"
            :to="nav.to"
            :aria-current="isCurrent(nav.to) ? 'page' : undefined"
            class="flex h-12 items-center justify-between rounded-inner px-3 text-[16px] text-ink-2 transition-colors duration-160 hover:bg-hover hover:text-ink aria-[current=page]:bg-brand-soft aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            @click="closeDrawer"
          >
            <span>{{ nav.label }}</span>
            <svg
              v-if="isCurrent(nav.to)"
              class="i size-[15px] text-ink-4"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M9.5 6l6 6-6 6" />
            </svg>
          </RouterLink>
        </nav>

        <!-- 抽屉底：登录 / 夜间模式 / 标语 -->
        <div class="border-t border-line px-[18px] pt-3.5 pb-5 text-[12.5px] leading-[1.6] text-ink-4">
          <button
            type="button"
            class="h-[42px] w-full rounded-inner border border-line-2 bg-surface-2 text-[15px] text-ink transition-colors duration-160 hover:border-ink-4 hover:bg-brand-soft"
            @click="goFromDrawer('/login')"
          >
            登录 / 注册
          </button>

          <button
            type="button"
            role="switch"
            :aria-checked="theme === 'dark'"
            aria-label="夜间模式"
            class="mt-1.5 -mb-1 flex h-10 w-full items-center gap-[9px] rounded-[8px] px-0.5 text-[13.5px] text-ink-3 transition-colors duration-160 hover:text-ink aria-checked:text-ink"
            @click="toggleTheme"
          >
            <svg class="i size-[15px]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.4 14.4A8.4 8.4 0 0 1 9.6 3.6a8.6 8.6 0 1 0 10.8 10.8z" />
            </svg>
            <span>夜间模式</span>
            <span
              class="relative ml-auto h-[22px] w-[38px] flex-none rounded-full transition-colors duration-200"
              :class="theme === 'dark' ? 'bg-ink' : 'bg-line-2'"
              aria-hidden="true"
            >
              <span
                class="absolute top-[3px] left-[3px] size-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-transform duration-200"
                :class="theme === 'dark' ? 'translate-x-4' : ''"
              ></span>
            </span>
          </button>

          <p class="mt-2.5">慢一点写，慢一点读。</p>
        </div>
      </div>
    </div>
  </div>
</template>
