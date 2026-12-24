<script setup lang="ts">
/**
 * 搜索页（007: search.html）
 * 骨架：main.wrap.layout--wide > .pagetop（大搜索框 searchbig + meta 行）+ .arc__items 紧凑结果 + .widehead 引导
 * 说明：meta 行 007 是「关键词 <mark>排版</mark> 找到 <b>7</b> 篇 · 用时 0.04 秒」，关键词用 mark 高亮
 * 假数据：等接上搜索接口后换成接口数据（现在不管搜什么都回设计稿里那 7 条结果）
 */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SearchBar from '@/components/search/SearchBar.vue'
import ArcList from '@/components/common/ArcList.vue'

const route = useRoute()
const router = useRouter()

const keyword = ref(typeof route.query.q === 'string' ? route.query.q : '')

watch(
  () => route.query.q,
  (q) => {
    keyword.value = typeof q === 'string' ? q : ''
  },
)

const searching = computed(() => keyword.value.trim().length > 0)

/* 假数据：搜索接口回来之前，先用 search.html 里那 7 条结果占位 */
const results = [
  { id: 1, date: '03-12', title: '用 8 个 CSS 变量撑起一整套界面', categoryName: '设计系统' },
  { id: 2, date: '03-09', title: '中文长文的行高、字距与最佳行长', categoryName: '阅读体验' },
  { id: 3, date: '03-05', title: '为什么我把目录从侧边栏挪进了正文', categoryName: '前端工程' },
  { id: 4, date: '02-28', title: '首页改版复盘：删掉 60% 的元素之后', categoryName: '复盘' },
  { id: 5, date: '02-21', title: '静态博客的搜索，可以不用后端', categoryName: '前端工程' },
  { id: 6, date: '02-14', title: '写给三年后的自己：别再加动效了', categoryName: '随笔' },
  {
    id: 7,
    date: '02-08',
    title: '间距不是 4 的倍数就算了：一套 8 点网格的落地',
    categoryName: '设计系统',
  },
]

/* 用时（假数据：README 里那句「两百毫秒内出结果」的设计值写成 0.04 秒） */
const costSeconds = '0.04'

function onSearch(value: string) {
  router.push({ path: '/search', query: { q: value } })
}
</script>

<template>
  <div id="searchView">
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <!-- 007: .pagetop —— 大搜索框 + meta 状态条 -->
      <div class="mb-[26px] flex flex-col gap-2.5 border-b border-line-2 pb-3.5">
        <SearchBar v-model="keyword" @search="onSearch" />

        <div class="flex flex-wrap items-center gap-2 text-[14px] text-ink-4">
          <template v-if="searching">
            <span>关键词</span>
            <mark class="rounded-[3px] bg-brand-soft px-px font-semibold text-ink">{{
              keyword
            }}</mark>
            <span>找到</span>
            <b class="text-ink">{{ results.length }}</b>
            <span>篇</span>
            <span aria-hidden="true">·</span>
            <span>用时 {{ costSeconds }} 秒</span>
          </template>
          <span v-else>输入关键词开始搜索</span>
        </div>
      </div>

      <!-- 007: .arc__items -->
      <ArcList v-if="searching" :items="results" />

      <!-- 007: .widehead —— 没有找到想要的？/ 按标签浏览 -->
      <div class="mt-[34px] mb-4 flex items-baseline gap-2.5">
        <span class="text-[14px] text-ink-4">没有找到想要的？</span>
        <RouterLink
          to="/tags"
          class="ml-auto inline-flex items-center gap-[5px] text-[14.5px] text-ink-3 transition-colors duration-160 hover:text-ink"
        >
          按标签浏览
          <svg class="i size-[13px]" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 6l6 6-6 6" />
          </svg>
        </RouterLink>
      </div>
    </main>
  </div>
</template>
