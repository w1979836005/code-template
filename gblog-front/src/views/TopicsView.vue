<script setup lang="ts">
// 专题总览页（007: topics.html）：PageTop + 专题卡片网格
import PageTop from '@/components/common/PageTop.vue'
import TopicCard from '@/components/topics/TopicCard.vue'
</script>

<template>
  <div id="topicsView">
    <main class="wrap layout--wide">
      <PageTop />
      <div class="topicgrid">
        <TopicCard />
      </div>
    </main>
  </div>
</template>
