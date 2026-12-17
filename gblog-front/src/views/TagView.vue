<script setup lang="ts">
// 标签详情页（007: tag.html）：PageTop + 紧凑文章列表 + 分页
import PageTop from '@/components/common/PageTop.vue'
import ArcList from '@/components/common/ArcList.vue'
import Pager from '@/components/common/Pager.vue'
</script>

<template>
  <div id="tagView">
    <main class="wrap layout--wide">
      <PageTop />
      <ArcList />
      <Pager />
    </main>
  </div>
</template>
