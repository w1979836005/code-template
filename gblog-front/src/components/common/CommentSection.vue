<script setup lang="ts">
/**
 * 评论区（标题 + 数量 + 评论列表 + 输入框）
 * 007 参考：post.html 的 section.comments、moment.html 的 section.card.mcomments
 *
 * 待实现：
 * - props.title（默认「评论」/「N 条评论」）、props.comments、props.placeholder
 * - 内部组合 CommentItem（列表）+ 评论输入框（内容校验、提交、未登录引导）
 * - emit：submit(content, replyTo?)、like(comment)
 */
</script>

<template>
  <div id="commentSection"></div>
</template>
