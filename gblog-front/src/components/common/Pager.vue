<script setup lang="ts">
/**
 * 分页器
 * 007 参考：.pager（上一页 / 页码 / 省略号 / 下一页）
 * 出现在：全部文章、分类详情、标签详情、专题详情
 *
 * 待实现：
 * - props：page、pageSize、total（或 totalPages）
 * - emit：update:page
 * - 页码过多时中间用「…」收折，当前页 aria-current="true"
 */
</script>

<template>
  <div id="pager"></div>
</template>
