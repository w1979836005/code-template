<script setup lang="ts">
// 全部文章页（007: posts.html）：PageTop（共 N 篇 · 最近更新 · 按年份浏览）+ PostListCard（复用首页的列表卡）
import PageTop from '@/components/common/PageTop.vue'
import PostListCard from '@/components/home/PostListCard.vue'
</script>

<template>
  <div id="postListView">
    <main class="wrap layout--wide">
      <PageTop />
      <PostListCard />
    </main>
  </div>
</template>
