<script setup lang="ts">
/**
 * 全部文章页（007: posts.html）
 * 骨架：main.wrap.layout--wide > .pagetop（只有 meta 状态条）+ section.card.feed（复用首页的文章流卡片）
 * 说明：feed__head 在全部文章页是「列表 + 排序（最新/最热/精选）+ 按年份浏览 → /archive」，
 *      首页那份是「最新文章 + 排序 + 全部 128 篇」，所以给 PostListCard 传了 title / more 两个覆盖项
 */
import PageTop from '@/components/common/PageTop.vue'
import PostListCard from '@/components/home/PostListCard.vue'

const pageTop = [{ text: '共 128 篇' }, { text: '最近更新 2026-03-12' }]
</script>

<template>
  <div id="postListView">
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />
      <PostListCard title="列表" :more="{ text: '按年份浏览', to: '/archive' }" />
    </main>
  </div>
</template>
