<script setup lang="ts">
/**
 * 专题总览页（007: topics.html）
 * 骨架：main.wrap.layout--wide > .pagetop（6 个专题 · 共 57 篇）+ .topicgrid（专题卡网格）
 *   - .topicgrid：auto-fill 最小 258px，间距 14px；≤900 收成单列
 * 假数据：等接上专题接口后换成接口数据
 */
import PageTop from '@/components/common/PageTop.vue'
import TopicCard from '@/components/topics/TopicCard.vue'

interface TopicItem {
  id: number
  title: string
  description: string
  cover: string
  postCount: number
  statusText: string
}

const topics: TopicItem[] = [
  {
    id: 1,
    title: '把阅读沉下来',
    description: '关于行长、行高、留白和节奏的一切。让一篇文章能从头读到尾。',
    cover: 'cover-a',
    postCount: 12,
    statusText: '持续更新',
  },
  {
    id: 2,
    title: '设计系统的加减法',
    description: '变量、网格、组件状态。一套系统怎么长出来，又怎么被削减。',
    cover: 'cover-e',
    postCount: 9,
    statusText: '持续更新',
  },
  {
    id: 3,
    title: '从零搭一个静态博客',
    description: '从选型到部署，以及那些写完才发现可以不用写的功能。',
    cover: 'cover-d',
    postCount: 8,
    statusText: '持续更新',
  },
  {
    id: 4,
    title: '中文排版的细节',
    description: '标点、字距、中西混排，那些不修也过得去但修了就舒服的地方。',
    cover: 'cover-b',
    postCount: 11,
    statusText: '持续更新',
  },
  {
    id: 5,
    title: '性能与克制',
    description: '删掉一个特效，比加一条优化规则更有效。',
    cover: 'cover-c',
    postCount: 7,
    statusText: '持续更新',
  },
  {
    id: 6,
    title: '一个人的工作流',
    description: '写作、整理、发布、复盘。一个人也要有流水线。',
    cover: 'cover-f',
    postCount: 10,
    statusText: '持续更新',
  },
]

/* 「共 57 篇」是 6 个专题的篇数之和 */
const pageTop = [
  { text: `${topics.length} 个专题` },
  { text: `共 ${topics.reduce((sum, item) => sum + item.postCount, 0)} 篇` },
]
</script>

<template>
  <div id="topicsView">
    <!-- 007: main.wrap.layout--wide -->
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 007: .topicgrid（auto-fill 258px、间距 14px；≤900 单列） -->
      <div
        class="grid grid-cols-[repeat(auto-fill,minmax(258px,1fr))] gap-3.5 max-[900px]:grid-cols-1"
      >
        <TopicCard v-for="item in topics" :key="item.id" :topic="item" />
      </div>
    </main>
  </div>
</template>
