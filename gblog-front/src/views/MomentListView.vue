<script setup lang="ts">
/**
 * 说说列表页（007: shuoshuo.html）
 * 结构：main.wrap.layout--narrow.layout--feed > PageTop（.pagetop .meta）+ .moments（时间轴）
 * 时间轴：贯穿竖线是 .moments::before（left 93px / top 12 / bottom 24 / 1px line-2），≤900 收到 left 9px；
 *         圆点与日期栏在 MomentCard 里
 * 假数据：取 shuoshuo.html 的几条说说，等接上说说接口后换成接口数据
 * 未还原：007 里的视频说说（.moment__video，本项目没有视频组件）与「加载更多」
 */
import { ref } from 'vue'
import PageTop from '@/components/common/PageTop.vue'
import MomentCard from '@/components/moment/MomentCard.vue'

interface MomentItemData {
  id: number
  content: string
  /** 配图：用 .cover-art cover-x 的纯 CSS 封面，传 'cover-a'..'cover-f' */
  images?: string[]
  /** 已格式化的时间，如「3 月 12 日 21:40」 */
  createdAt: string
  likes: number
  commentCount: number
  liked?: boolean
  isQuote?: boolean
  quoteFrom?: string
  authorName?: string
  authorHandle?: string
  authorAvatarText?: string
  authorBadge?: string
  weekday?: string
  dateLabel?: string
  timeText?: string
}

const pageTop = [{ text: '12 条' }, { text: '最近更新 3 月 12 日' }]

const moments = ref<MomentItemData[]>([
  {
    id: 1,
    content:
      '把首页的分割线又删了两条。现在整页只剩三种线：卡片边框、条目分隔、页脚。看着舒服多了。',
    createdAt: '3 月 12 日 21:40',
    weekday: '周四',
    likes: 12,
    commentCount: 3,
    liked: false,
    authorName: '林间',
    authorHandle: '@linjian',
    authorAvatarText: '林',
    authorBadge: '站长',
  },
  {
    id: 2,
    content:
      '在 gblog 上看到「一屏只允许三次大声说话」，回头把我们后台首页的强调色砍到只剩一处。用户终于知道该先看哪儿了。',
    images: ['cover-b', 'cover-d', 'cover-e'],
    createdAt: '3 月 10 日 19:02',
    weekday: '周二',
    likes: 8,
    commentCount: 1,
    liked: false,
    authorName: '周一舟',
    authorHandle: '@yizhou',
    authorAvatarText: '周',
  },
  {
    id: 3,
    content: '写作的敌人不是没时间，是没想清楚。',
    createdAt: '3 月 8 日 10:15',
    weekday: '周六',
    likes: 24,
    commentCount: 5,
    liked: false,
    isQuote: true,
    authorName: '林间',
    authorHandle: '@linjian',
    authorAvatarText: '林',
    authorBadge: '站长',
  },
  {
    id: 4,
    content:
      '问了一圈为什么不用框架，答案其实都一样：十七个页面，改一个变量就够。\n复杂度的账要自己算，不是跟着热度走。',
    createdAt: '3 月 5 日 22:31',
    weekday: '周三',
    likes: 15,
    commentCount: 6,
    liked: false,
    authorName: '沈迟',
    authorHandle: '@shenchi',
    authorAvatarText: '沈',
  },
  {
    id: 5,
    content:
      '三月的第一件事：把「蓝紫」从这套设计里全部拿掉。黑白其实更难，因为没有颜色可以掩盖层级问题。',
    createdAt: '3 月 1 日 09:48',
    weekday: '周日',
    likes: 31,
    commentCount: 9,
    liked: false,
    authorName: '林间',
    authorHandle: '@linjian',
    authorAvatarText: '林',
    authorBadge: '站长',
  },
  {
    id: 6,
    content: '好的排版是不说话的。',
    createdAt: '2 月 21 日 11:36',
    weekday: '周六',
    likes: 22,
    commentCount: 3,
    liked: false,
    isQuote: true,
    authorName: '林间',
    authorHandle: '@linjian',
    authorAvatarText: '林',
    authorBadge: '站长',
  },
  {
    id: 7,
    content: '把 gblog 的字号方案抄到了自己的文档站，18px 正文真的比 15px 耐读。',
    images: ['cover-e'],
    createdAt: '2 月 18 日 14:05',
    weekday: '周二',
    likes: 11,
    commentCount: 2,
    liked: false,
    authorName: '苏野',
    authorHandle: '@suye',
    authorAvatarText: '苏',
  },
  {
    id: 8,
    content: '周末把十七个页面的页脚统一了，六列链接一次对齐，强迫症终于舒服。',
    images: ['cover-f', 'cover-a'],
    createdAt: '2 月 9 日 16:40',
    weekday: '周日',
    likes: 14,
    commentCount: 2,
    liked: false,
    authorName: '林间',
    authorHandle: '@linjian',
    authorAvatarText: '林',
    authorBadge: '站长',
  },
])

/* 点赞：本地先切换（假数据阶段：等接上点赞接口后以接口返回为准） */
function likeMoment(moment: MomentItemData) {
  const liked = !moment.liked
  moment.liked = liked
  moment.likes = Math.max(moment.likes + (liked ? 1 : -1), 0)
}
</script>

<template>
  <div id="momentListView">
    <!-- 007: main.wrap.layout--narrow.layout--feed -->
    <main
      class="mx-auto w-full max-w-[840px] px-6 pt-[34px] pb-16 max-[900px]:px-[18px] max-[900px]:pt-6 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 007: .moments（padding-top 4px，::before 是贯穿的时间轴竖线） -->
      <div
        class="relative pt-1 before:absolute before:top-3 before:bottom-6 before:left-[93px] before:w-px before:bg-line-2 before:content-[''] max-[900px]:before:left-[9px]"
      >
        <MomentCard
          v-for="moment in moments"
          :key="moment.id"
          :moment="moment"
          @like="likeMoment"
        />
      </div>
    </main>
  </div>
</template>
