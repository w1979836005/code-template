<script setup lang="ts">
// 404 页（007: 404.html）：.err（大号 404 + 文案 + 回首页/去归档）+「也许你想看」紧凑列表
import ArcList from '@/components/common/ArcList.vue'
</script>

<template>
  <div id="notFoundView">
    <main class="wrap layout--narrow">
      <ArcList />
    </main>
  </div>
</template>
