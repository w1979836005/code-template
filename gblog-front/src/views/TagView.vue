<script setup lang="ts">
/**
 * 标签详情页（007: tag.html）
 * 骨架：main.wrap.layout--wide > PageTop（只一条 meta：26 篇 · 最近更新 2026-03-12）
 *       + .arc__items（紧凑列表，带分类）+ .pager
 * 分页：007 里这个标签一共 4 页（1 2 3 … 4），当前页在这里本地维护
 * 假数据：等接上标签文章接口后换成接口数据
 */
import { ref } from 'vue'
import PageTop from '@/components/common/PageTop.vue'
import ArcList from '@/components/common/ArcList.vue'
import Pager from '@/components/common/Pager.vue'

const pageTop = [{ text: '26 篇' }, { text: '最近更新 2026-03-12' }]

interface TagPost {
  id: number
  date: string
  title: string
  categoryName: string
}

const posts: TagPost[] = [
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
  { id: 8, date: '01-30', title: '深色模式的三种做法，以及各自的代价', categoryName: '阅读体验' },
  { id: 9, date: '01-22', title: '我的写作流程：从草稿到发布只按三次键', categoryName: '随笔' },
  {
    id: 10,
    date: '01-15',
    title: '用 CSS 变量做主题切换，别用 JS 换 class',
    categoryName: '前端工程',
  },
]

const page = ref(1)
const totalPages = 4
</script>

<template>
  <div id="tagView">
    <!-- 007: main.wrap.layout--wide -->
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 007: .arc__items（标签页的紧凑列表带分类名，贴右） -->
      <ArcList :items="posts" />

      <!-- 007: .pager -->
      <Pager :page="page" :total-pages="totalPages" @update:page="page = $event" />
    </main>
  </div>
</template>
