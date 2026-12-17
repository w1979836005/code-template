<script setup lang="ts">
// 归档页（007: archive.html）：PageTop + 年份区块（ArchiveCard 循环，每年一个：年份 + 篇数，内含按月分组的紧凑列表）
import PageTop from '@/components/common/PageTop.vue'
import ArchiveCard from '@/components/archive/ArchiveCard.vue'
</script>

<template>
  <div id="archiveView">
    <main class="wrap layout--wide">
      <PageTop />
      <div class="years">
        <ArchiveCard />
      </div>
    </main>
  </div>
</template>
