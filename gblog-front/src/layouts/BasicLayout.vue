<script setup lang="ts">
/**
 * 基础布局：GlobalHeader + 路由内容 + GlobalFooter
 * 说明：
 * - 写作台（/write）在 007 里是独立布局（write.html 没有页头页脚），所以它不走这个布局
 * - 这里不要给 GlobalHeader 套一层 div：套了的话那个 div 高度只有「公告条 + 页头」这么高，
 *   它就成了页头 sticky 的包含块，滚过这段高度后页头就吸不住了（会跟着滚走）
 */
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalFooter from '@/components/GlobalFooter.vue'
</script>

<template>
  <div id="basicLayout" class="flex min-h-screen flex-col">
    <GlobalHeader />
    <div id="content" class="flex-1">
      <router-view />
    </div>
    <div id="footer">
      <GlobalFooter />
    </div>
  </div>
</template>
