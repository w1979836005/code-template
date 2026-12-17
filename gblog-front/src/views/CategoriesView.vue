<script setup lang="ts">
// 分类总览页（007: categories.html）：PageTop + 分类大卡片网格
import PageTop from '@/components/common/PageTop.vue'
import CategoryCard from '@/components/categories/CategoryCard.vue'
</script>

<template>
  <div id="categoriesView">
    <main class="wrap layout--wide">
      <PageTop />
      <div class="catgrid2">
        <CategoryCard />
      </div>
    </main>
  </div>
</template>
