<script setup lang="ts">
/**
 * 基础布局：GlobalHeader + 路由内容 + GlobalFooter
 * 说明：写作台（/write）在 007 里是独立布局（write.html 没有页头页脚），所以它不走这个布局
 */
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalFooter from '@/components/GlobalFooter.vue'
</script>

<template>
  <div id="basicLayout" class="flex min-h-screen flex-col">
    <div id="header">
      <GlobalHeader />
    </div>
    <div id="content" class="flex-1">
      <router-view />
    </div>
    <div id="footer">
      <GlobalFooter />
    </div>
  </div>
</template>
