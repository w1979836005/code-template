<script setup lang="ts">
// 专题详情页（007: topic.html）：PageTop + 文章卡片网格（与分类详情同一个卡片）+ 分页
import PageTop from '@/components/common/PageTop.vue'
import PostCardItem from '@/components/category/PostCardItem.vue'
import Pager from '@/components/common/Pager.vue'
</script>

<template>
  <div id="topicView">
    <main class="wrap layout--wide">
      <PageTop />
      <div class="postgrid">
        <PostCardItem />
      </div>
      <Pager />
    </main>
  </div>
</template>
