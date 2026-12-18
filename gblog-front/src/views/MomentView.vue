<script setup lang="ts">
/**
 * 说说详情页（007: moment.html）
 * 结构：main.wrap.layout--narrow.layout--feed > MomentDetailCard（article.card.mview）
 *       + CommentSection（section.card.mcomments#cmt，boxed / 表单在列表后 / 头部「去留言板」）
 * 假数据：说说正文与配图照 moment.html；评论照 moment.html 的 3 条（含 1 条楼中楼），等接上接口后换成接口数据
 * 未还原：007 页尾的相邻说说 .mvnav（上一页 / 下一页）
 */
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import MomentDetailCard from '@/components/moment/MomentDetailCard.vue'
import CommentSection from '@/components/common/CommentSection.vue'
import type { CommentItemData } from '@/types/comment'

interface MomentDetailData {
  id: number
  content: string
  images?: string[]
  createdAt: string
  likes: number
  commentCount: number
  liked?: boolean
  authorName?: string
  authorHandle?: string
  authorAvatarText?: string
  authorBadge?: string
}

const route = useRoute()

const moment = ref<MomentDetailData>({
  id: Number(route.params.id) || 1,
  content:
    '把首页的分割线又删了两条。现在整页只剩三种线：卡片边框、条目分隔、页脚。看着舒服多了。\n删线这件事有个副作用：间距必须自己扛住层级。以前靠一根线就能分开的两块内容，现在得靠 24 和 32 这两档留白说话。改完之后翻了一遍全站，凡是"看着有点挤"的地方，基本都是间距没到位，而不是少了一根线。',
  images: ['cover-a', 'cover-d', 'cover-e'],
  createdAt: '3 月 12 日 21:40',
  likes: 12,
  commentCount: 3,
  liked: false,
  authorName: '林间',
  authorHandle: '@linjian',
  authorAvatarText: '林',
  authorBadge: '站长',
})

const comments = ref<CommentItemData[]>([
  {
    id: 1,
    nickname: '沈迟',
    avatarText: '沈',
    avatarTone: 'b',
    createdAt: '3 月 12 日 22:06',
    content: '"间距自己扛层级"这句要抄走了。我们组正在为这件事吵架。',
    likes: 6,
    liked: false,
  },
  {
    id: 2,
    nickname: '周一舟',
    avatarText: '周',
    createdAt: '3 月 12 日 22:31',
    content: '三种线这个约束挺好，比"少用线"具体多了。',
    likes: 4,
    liked: false,
    replies: [
      {
        id: 21,
        nickname: '林间',
        avatarText: '林',
        createdAt: '3 月 12 日 23:02',
        content: '对，约束要能被检验，否则写进规范也没人执行。',
        likes: 2,
        liked: false,
      },
    ],
  },
])

/* 详情卡的点赞：本地先切换（假数据阶段：等接上点赞接口后以接口返回为准） */
function likeMoment(item: MomentDetailData) {
  const liked = !item.liked
  item.liked = liked
  item.likes = Math.max(item.likes + (liked ? 1 : -1), 0)
}
</script>

<template>
  <div id="momentView">
    <!-- 007: main.wrap.layout--narrow.layout--feed -->
    <main
      class="mx-auto w-full max-w-[840px] px-6 pt-[34px] pb-16 max-[900px]:px-[18px] max-[900px]:pt-6 max-[900px]:pb-12"
    >
      <MomentDetailCard :moment="moment" @like="likeMoment" />

      <!-- 007: section.card.mcomments#cmt（评论区在标题上写了数量，所以 title 直接给「3 条评论」） -->
      <CommentSection
        boxed
        :form-first="false"
        title="3 条评论"
        :header-link="{ text: '去留言板', to: '/guestbook' }"
        :comments="comments"
        placeholder="说点什么…"
      />
    </main>
  </div>
</template>
