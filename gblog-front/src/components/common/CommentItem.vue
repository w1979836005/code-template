<script setup lang="ts">
/**
 * 单条评论 / 留言回复
 * 007 参考：.cmt（.cmt__body > .cmt__top + .cmt__text），楼中楼用 .cmt.cmt--reply
 * 复用在：文章详情评论、说说详情评论、留言板
 *
 * 待实现：
 * - props.comment：{ id, userId, nickname, avatar, createdAt, content, replyToNickname?, likes? }
 * - 回复按钮 → emit('reply', comment)，点赞 → emit('like', comment)
 */
</script>

<template>
  <div id="commentItem"></div>
</template>
