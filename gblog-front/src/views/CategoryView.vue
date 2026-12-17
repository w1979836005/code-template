<script setup lang="ts">
// 分类详情页（007: category.html）：PageTop + 文章卡片网格 + 分页
import PageTop from '@/components/common/PageTop.vue'
import PostCardItem from '@/components/category/PostCardItem.vue'
import Pager from '@/components/common/Pager.vue'
</script>

<template>
  <div id="categoryView">
    <main class="wrap layout--wide">
      <PageTop />
      <div class="postgrid">
        <PostCardItem />
      </div>
      <Pager />
    </main>
  </div>
</template>
