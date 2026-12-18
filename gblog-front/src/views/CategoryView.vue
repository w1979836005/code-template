<script setup lang="ts">
/**
 * 分类详情页（007: category.html）
 * 骨架：main.wrap.layout--wide > PageTop（只一条 meta：24 篇 · 最近更新 2026-03-12）
 *       + .postgrid（两列文章卡；≤900 收成单列、间距 12px）+ .pager
 * 分页：007 里这个分类是 3 页，当前页在这里本地维护
 * 假数据：等接上分类文章接口后换成接口数据
 */
import { ref } from 'vue'
import PageTop from '@/components/common/PageTop.vue'
import PostCardItem from '@/components/category/PostCardItem.vue'
import Pager from '@/components/common/Pager.vue'

const pageTop = [{ text: '24 篇' }, { text: '最近更新 2026-03-12' }]

interface CategoryPost {
  id: number
  title: string
  summary: string
  categoryName: string
  publishedAt: string
  authorName: string
  viewCount: string
  readMinutes: number
}

const posts: CategoryPost[] = [
  {
    id: 1,
    title: '用 8 个 CSS 变量撑起一整套界面',
    summary:
      '颜色、圆角、间距、阴影、缓动，只要控制在八个变量以内，改版就不会失控。这里是我们那份设计变量的最终形态，以及每个变量被砍掉又加回来的理由。',
    categoryName: '设计系统',
    publishedAt: '2026-03-12',
    authorName: '林间',
    viewCount: '3.2k',
    readMinutes: 8,
  },
  {
    id: 8,
    title: '间距不是 4 的倍数就算了：一套 8 点网格的落地',
    summary:
      '先定网格再画界面，和先画界面再倒推网格，是两种完全不同的痛苦。这篇写清楚我们最后为什么选了 8 而不是 4。',
    categoryName: '设计系统',
    publishedAt: '2026-02-08',
    authorName: '林间',
    viewCount: '2.2k',
    readMinutes: 7,
  },
  {
    id: 13,
    title: '按钮的七种状态，以及为什么第八种不该存在',
    summary: '默认、悬停、按下、聚焦、禁用、加载、成功——到这里就够了。再多一种，用户就要开始猜了。',
    categoryName: '设计系统',
    publishedAt: '2025-12-28',
    authorName: '阿澈',
    viewCount: '4.6k',
    readMinutes: 8,
  },
  {
    id: 2,
    title: '中文长文的行高、字距与最佳行长',
    summary:
      '16px 正文字号配 1.72 行高只是起点。真正决定阅读节奏的是每行 34–38 个汉字这个区间，以及段间距与行距之间那个不太好描述的比例。',
    categoryName: '阅读体验',
    publishedAt: '2026-03-09',
    authorName: '沈迟',
    viewCount: '2.7k',
    readMinutes: 11,
  },
  {
    id: 3,
    title: '为什么我把目录从侧边栏挪进了正文',
    summary:
      '侧边目录看起来很专业，但它让正文的可用宽度少了 180px。改成段内锚点加一个浮动胶囊之后，移动端的跳出率降了 11%。',
    categoryName: '前端工程',
    publishedAt: '2026-03-05',
    authorName: '阿澈',
    viewCount: '4.1k',
    readMinutes: 6,
  },
  {
    id: 4,
    title: '首页改版复盘：删掉 60% 的元素之后',
    summary:
      '一次没有增加任何新功能的改版，只是把东西一件一件拿走。数据上停留时长涨了 24%，而代码少了四百多行。',
    categoryName: '复盘',
    publishedAt: '2026-02-28',
    authorName: '林间',
    viewCount: '6.8k',
    readMinutes: 9,
  },
  {
    id: 5,
    title: '静态博客的搜索，可以不用后端',
    summary:
      '一个 40KB 的倒排索引、一次在 Worker 里跑的粗粒度分词、两百毫秒内出结果。附完整实现，以及三个我踩过的坑。',
    categoryName: '前端工程',
    publishedAt: '2026-02-21',
    authorName: '沈迟',
    viewCount: '1.9k',
    readMinutes: 14,
  },
  {
    id: 6,
    title: '写给三年后的自己：别再加动效了',
    summary:
      '每一个动效在当时都有理由。三年后再看，整个页面像在抽搐。这篇是一次克制的宣言，也是一份自用的检查清单。',
    categoryName: '随笔',
    publishedAt: '2026-02-14',
    authorName: '阿澈',
    viewCount: '9.5k',
    readMinutes: 5,
  },
  {
    id: 8,
    title: '间距不是 4 的倍数就算了：一套 8 点网格的落地',
    summary:
      '先定网格再画界面，和先画界面再倒推网格，是两种完全不同的痛苦。这篇写清楚我们最后为什么选了 8 而不是 4。',
    categoryName: '设计系统',
    publishedAt: '2026-02-08',
    authorName: '林间',
    viewCount: '2.2k',
    readMinutes: 7,
  },
]

const page = ref(1)
const totalPages = 3
</script>

<template>
  <div id="categoryView">
    <!-- 007: main.wrap.layout--wide -->
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 007: .postgrid（auto-fill 320px、间距 16px；≤900 单列 + 间距 12px） -->
      <div
        class="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4 max-[900px]:grid-cols-1 max-[900px]:gap-3"
      >
        <!-- 007 里第 2 张卡在页尾又出现了一次（同一篇文章），key 用下标避免重复 id -->
        <PostCardItem v-for="(post, index) in posts" :key="index" :post="post" />
      </div>

      <!-- 007: .pager -->
      <Pager :page="page" :total-pages="totalPages" @update:page="page = $event" />
    </main>
  </div>
</template>
