<script setup lang="ts">
// 友链页（007: links.html）：PageTop + 友链卡片网格 + 申请友链说明
import PageTop from '@/components/common/PageTop.vue'
import LinkCard from '@/components/links/LinkCard.vue'
import ApplyGuide from '@/components/links/ApplyGuide.vue'
</script>

<template>
  <div id="linksView">
    <main class="wrap layout--wide">
      <PageTop />
      <div class="linkgrid">
        <LinkCard />
      </div>
      <ApplyGuide />
    </main>
  </div>
</template>
