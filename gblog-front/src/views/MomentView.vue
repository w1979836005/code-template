<script setup lang="ts">
// 说说详情页（007: moment.html）：说说详情卡 + 评论区（复用 CommentSection）
import MomentDetailCard from '@/components/moment/MomentDetailCard.vue'
import CommentSection from '@/components/common/CommentSection.vue'
</script>

<template>
  <div id="momentView">
    <main class="wrap layout--narrow layout--feed">
      <MomentDetailCard />
      <CommentSection />
    </main>
  </div>
</template>
