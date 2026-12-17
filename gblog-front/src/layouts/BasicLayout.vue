<script setup lang="ts">
/**
 * 基础布局：GlobalHeader + 路由内容 + GlobalFooter
 * 待实现：接入 router-view，并把布局路由挂到 router 的 children 上
 */
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalFooter from '@/components/GlobalFooter.vue'
</script>

<template>
  <div id="basicLayout">
    <div id="header">
      <GlobalHeader />
    </div>
    <div id="content"></div>
    <div id="footer">
      <GlobalFooter />
    </div>
  </div>
</template>
