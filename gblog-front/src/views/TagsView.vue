<script setup lang="ts">
// 全部标签页（007: tags.html）：标签云 + PageTop（20 个标签 · 128 篇 · 按分类浏览）
import TagCloud from '@/components/tags/TagCloud.vue'
import PageTop from '@/components/common/PageTop.vue'
</script>

<template>
  <div id="tagsView">
    <main class="wrap layout--wide">
      <TagCloud />
      <PageTop />
    </main>
  </div>
</template>
