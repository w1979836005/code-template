<script setup lang="ts">
// 说说列表页（007: shuoshuo.html）：PageTop + 说说卡片列表（MomentCard 循环）
import PageTop from '@/components/common/PageTop.vue'
import MomentCard from '@/components/moment/MomentCard.vue'
</script>

<template>
  <div id="momentListView">
    <main class="wrap layout--narrow layout--feed">
      <PageTop />
      <div class="moments">
        <MomentCard />
      </div>
    </main>
  </div>
</template>
