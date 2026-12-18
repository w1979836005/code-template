<script setup lang="ts">
/**
 * 分类总览页（007: categories.html）
 * 骨架：main.wrap.layout--wide > .pagetop（5 个分类 · 128 篇）+ .catgrid2（分类大卡网格）
 *   - .catgrid2：auto-fill 最小 302px，间距 16px；≤900 收成单列、间距 12px
 * 假数据：等接上分类接口后换成接口数据
 */
import PageTop from '@/components/common/PageTop.vue'
import CategoryCard from '@/components/categories/CategoryCard.vue'

interface CategoryItem {
  id: number
  name: string
  description: string
  postCount: number
  latestPostTitle: string
}

const categories: CategoryItem[] = [
  {
    id: 1,
    name: '设计系统',
    description: '变量、网格、组件状态、命名。一套系统怎么长出来，又怎么被削减。',
    postCount: 24,
    latestPostTitle: '用 8 个 CSS 变量撑起一整套界面',
  },
  {
    id: 2,
    name: '前端工程',
    description: 'CSS、构建、搜索、部署。写完能跑只是及格，能维护才是目标。',
    postCount: 31,
    latestPostTitle: '为什么我把目录从侧边栏挪进了正文',
  },
  {
    id: 3,
    name: '阅读体验',
    description: '行长、行高、留白、节奏，以及深色模式和目录该放在哪里。',
    postCount: 18,
    latestPostTitle: '中文长文的行高、字距与最佳行长',
  },
  {
    id: 4,
    name: '复盘',
    description: '每次改版之后的复盘：改了什么，数据怎么动，下次要不要还这么干。',
    postCount: 12,
    latestPostTitle: '首页改版复盘：删掉 60% 的元素之后',
  },
  {
    id: 5,
    name: '随笔',
    description: '关于写作、克制和一些没法归类的想法。',
    postCount: 43,
    latestPostTitle: '写给三年后的自己：别再加动效了',
  },
]

const pageTop = [{ text: `${categories.length} 个分类` }, { text: '128 篇' }]
</script>

<template>
  <div id="categoriesView">
    <!-- 007: main.wrap.layout--wide -->
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 007: .catgrid2（auto-fill 302px；≤900 单列 + 间距 12px） -->
      <div
        class="grid grid-cols-[repeat(auto-fill,minmax(302px,1fr))] gap-4 max-[900px]:grid-cols-1 max-[900px]:gap-3"
      >
        <CategoryCard v-for="item in categories" :key="item.id" :category="item" />
      </div>
    </main>
  </div>
</template>
