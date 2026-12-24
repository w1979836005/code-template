<script setup lang="ts">
/**
 * 归档页（007: archive.html）
 * 骨架：main.wrap.layout--wide > .pagetop（meta 状态条）+ .years（年份板块，宽幅三列自适应）
 * 说明：.layout--wide 的桌面内边距是 30 / 0 / 64（左右不留白，由 .wrap 的 1240 限宽兜住），
 *      ≤900 时变成 20 / 16 / 48
 * 假数据：等接上归档接口后换成接口数据
 */
import PageTop from '@/components/common/PageTop.vue'
import ArchiveCard from '@/components/archive/ArchiveCard.vue'

const pageTop = [
  { text: '共 128 篇' },
  { text: '最近更新 2026-03-12' },
  { text: '按列表查看', to: '/posts' },
  { text: '按专题浏览', to: '/topics' },
]

interface ArchivePost {
  id: number
  date: string
  title: string
  categoryName?: string
}

interface ArchiveMonth {
  month: number
  posts: ArchivePost[]
}

interface ArchiveYear {
  year: number
  total: number
  months: ArchiveMonth[]
}

const years: ArchiveYear[] = [
  {
    year: 2026,
    total: 12,
    months: [
      {
        month: 3,
        posts: [
          { id: 1, date: '03-12', title: '用 8 个 CSS 变量撑起一整套界面' },
          { id: 2, date: '03-09', title: '中文长文的行高、字距与最佳行长' },
          { id: 3, date: '03-05', title: '为什么我把目录从侧边栏挪进了正文' },
          { id: 4, date: '03-01', title: '把交互做减法：一套让阅读沉下来的排版系统' },
        ],
      },
      {
        month: 2,
        posts: [
          { id: 5, date: '02-28', title: '首页改版复盘：删掉 60% 的元素之后' },
          { id: 6, date: '02-21', title: '静态博客的搜索，可以不用后端' },
          { id: 7, date: '02-14', title: '写给三年后的自己：别再加动效了' },
          { id: 8, date: '02-08', title: '间距不是 4 的倍数就算了：一套 8 点网格的落地' },
        ],
      },
      {
        month: 1,
        posts: [
          { id: 9, date: '01-30', title: '深色模式的三种做法，以及各自的代价' },
          { id: 10, date: '01-22', title: '我的写作流程：从草稿到发布只按三次键' },
          { id: 11, date: '01-15', title: '用 CSS 变量做主题切换，别用 JS 换 class' },
          { id: 12, date: '01-06', title: '一年写了 128 篇之后，我删掉了 40 篇' },
        ],
      },
    ],
  },
  {
    year: 2025,
    total: 5,
    months: [
      {
        month: 12,
        posts: [
          { id: 13, date: '12-28', title: '按钮的七种状态，以及为什么第八种不该存在' },
          { id: 14, date: '12-19', title: '把 12 栏网格换成 8 点网格之后' },
          { id: 15, date: '12-11', title: '无障碍不是加分项，是及格线' },
        ],
      },
      {
        month: 11,
        posts: [
          { id: 16, date: '11-27', title: '给静态站做站内搜索的三个方案' },
          { id: 17, date: '11-19', title: '为什么我的文章页面没有侧边栏' },
        ],
      },
    ],
  },
  {
    year: 2024,
    total: 2,
    months: [
      {
        month: 12,
        posts: [
          { id: 18, date: '12-30', title: '第一年：写了 31 篇，删了 12 篇' },
          { id: 19, date: '12-08', title: '关于这个站为什么长得这么素' },
        ],
      },
    ],
  },
]
</script>

<template>
  <div id="archiveView">
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 年份板块：宽幅三列自适应（007: .years，≤900 收成单列） -->
      <div
        class="years grid grid-cols-[repeat(auto-fit,minmax(318px,1fr))] gap-x-11 gap-y-[34px] max-[900px]:grid-cols-1 max-[900px]:gap-7"
      >
        <ArchiveCard v-for="item in years" :key="item.year" v-bind="item" />
      </div>
    </main>
  </div>
</template>
