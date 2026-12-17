<script setup lang="ts">
/**
 * 紧凑文章列表（单行：日期 + 标题 + 可选分类）
 * 007 参考：.arc__items > a（.arc__date / .arc__t / .arc__cat）
 * 复用在：归档页（年月分组内）、标签详情、搜索页、404（也许你想看）
 *
 * 待实现：
 * - props.items：Array<{ id: number; date: string; title: string; categoryName?: string }>
 * - 点击跳文章详情
 */
</script>

<template>
  <div id="arcList"></div>
</template>
