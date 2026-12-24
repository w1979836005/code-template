<script setup lang="ts">
/**
 * 留言板页（007: guestbook.html）
 * 结构：main.wrap.layout--narrow.layout--feed > GuestbookForm（form.gbform.card）+ GuestbookList（.gbhead + .card.gbcard）
 * 说明：.layout--narrow 是 34/24/64、≤900 是 24/18/48；.layout--feed 把最大宽度放宽到 840
 * 假数据：留言照 guestbook.html 的 9 条（含 2 条楼中楼回复），等接上留言接口后换成接口数据
 */
import { ref } from 'vue'
import GuestbookForm from '@/components/guestbook/GuestbookForm.vue'
import GuestbookList from '@/components/guestbook/GuestbookList.vue'
import type { CommentItemData } from '@/types/comment'

const messages = ref<CommentItemData[]>([
  {
    id: 1,
    nickname: '周一舟',
    avatarText: '周',
    createdAt: '3 月 12 日 18:40',
    content: '站做得很清爽，第一次来就从头翻到尾。黑白这次改动之后反而更有辨识度了。',
  },
  {
    id: 2,
    nickname: '沈迟',
    avatarText: '沈',
    createdAt: '3 月 10 日 09:12',
    content: '想请教一下深色模式那篇里提到的变量切换，能不能贴一下完整代码？',
    replies: [
      {
        id: 21,
        nickname: '林间',
        avatarText: '林',
        createdAt: '3 月 10 日 10:05',
        content: '可以，下一篇会专门写这个，大概这周末。',
      },
    ],
  },
  {
    id: 3,
    nickname: '阿澈',
    avatarText: '阿',
    createdAt: '3 月 6 日 21:30',
    content: '留言板不登录就能写，这点很难得。现在到处都要注册。',
  },
  {
    id: 4,
    nickname: '南山',
    avatarText: '南',
    createdAt: '3 月 2 日 14:08',
    content: '从友链那边过来的，RSS 已订阅。期待四月。',
  },
  {
    id: 5,
    nickname: '苏野',
    avatarText: '苏',
    createdAt: '2 月 28 日 11:47',
    content: '首页那句「一屏只允许三次大声说话」深得我心，已经抄到自己项目的规范里了。',
  },
  {
    id: 6,
    nickname: '陈拾',
    avatarText: '拾',
    createdAt: '2 月 24 日 16:20',
    content: '无障碍那篇很有用，我们组已经按里面说的改了一轮。',
  },
  {
    id: 7,
    nickname: '林墨',
    avatarText: '墨',
    createdAt: '2 月 18 日 10:03',
    content: '想请问一下首页那个「一屏三次大声说话」的说法，有没有更具体的判断标准？',
    replies: [
      {
        id: 71,
        nickname: '林间',
        avatarText: '林',
        createdAt: '2 月 18 日 11:40',
        content: '看信息层级：一屏里被加粗、变色、放大超过三次，用户就没有落点了。',
      },
    ],
  },
  {
    id: 8,
    nickname: '野径',
    avatarText: '野',
    createdAt: '2 月 10 日 19:26',
    content: '从产品群里看到的链接，已经加进收藏夹了。',
  },
  {
    id: 9,
    nickname: '旧友',
    avatarText: '旧',
    createdAt: '2 月 2 日 08:55',
    content: '之前的版本更花哨，现在这个反而更耐看。支持。',
  },
])

/* 回复目标：007 留言列表没有「回复」按钮，点不到；CommentItem 的回复按钮打开后这里就生效 */
const replyTo = ref<CommentItemData | null>(null)
let localSeq = 0

function handleSubmit(payload: { nickname: string; email: string; content: string }) {
  const nickname = payload.nickname || '匿名'
  const created: CommentItemData = {
    id: 10_000 + ++localSeq,
    nickname,
    avatarText: nickname.slice(0, 1),
    createdAt: '刚刚',
    content: payload.content,
  }

  /* 假数据阶段：等接上留言接口后以接口返回为准；邮箱只用于回信，这里不展示 */
  if (replyTo.value) {
    replyTo.value.replies = [...(replyTo.value.replies ?? []), created]
  } else {
    messages.value.unshift(created)
  }
  replyTo.value = null
}

function handleReply(comment: CommentItemData) {
  replyTo.value = comment
}

function handleLike(comment: CommentItemData) {
  const liked = !comment.liked
  comment.liked = liked
  comment.likes = Math.max((comment.likes ?? 0) + (liked ? 1 : -1), 0)
}
</script>

<template>
  <div id="guestbookView">
    <!-- 007: main.wrap.layout--narrow.layout--feed -->
    <main
      class="mx-auto w-full max-w-[840px] px-6 pt-[34px] pb-16 max-[900px]:px-[18px] max-[900px]:pt-6 max-[900px]:pb-12"
    >
      <GuestbookForm :reply-to="replyTo" @submit="handleSubmit" @cancel-reply="replyTo = null" />
      <GuestbookList :list="messages" @reply="handleReply" @like="handleLike" />
    </main>
  </div>
</template>
