<script setup lang="ts">
// 搜索页（007: search.html）：大搜索框 + 结果 meta（关键词 / 找到 N 篇 / 用时）+ 紧凑结果列表
import SearchBar from '@/components/search/SearchBar.vue'
import ArcList from '@/components/common/ArcList.vue'
</script>

<template>
  <div id="searchView">
    <main class="wrap layout--wide">
      <SearchBar />
      <div class="arc__items">
        <ArcList />
      </div>
    </main>
  </div>
</template>
