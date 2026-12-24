<script setup lang="ts">
/**
 * 文章详情页（007: post.html）
 * 骨架：main.wrap.layout--post（两列 minmax(0,716px) + 264px，≤900 单列）
 *  左栏：article.card > .article（头 / 正文 / 标签）+ .authorbox + nav.prevnext + section.comments
 *  右栏：aside.stickycol（吸顶 64+24，≤900 取消）> 本文目录 / 作者卡 / 相关文章
 * 说明：007 里作者条、上下篇、评论区都在 article.card 里面（外距 32px 是卡片内边距的延续）
 * 假数据：等接上文章详情 / 评论接口后换成接口数据
 */
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gblogMarkdown } from '@/utils/markdown'
import type { CommentItemData } from '@/types/comment'
import PostHeader from '@/components/post/PostHeader.vue'
import PostContent from '@/components/post/PostContent.vue'
import PostTags from '@/components/post/PostTags.vue'
import AuthorBox from '@/components/post/AuthorBox.vue'
import PrevNextNav from '@/components/post/PrevNextNav.vue'
import PostToc from '@/components/post/PostToc.vue'
import AsideAuthorCard from '@/components/post/AsideAuthorCard.vue'
import RelatedPosts from '@/components/post/RelatedPosts.vue'
import CommentSection from '@/components/common/CommentSection.vue'

const route = useRoute()
const router = useRouter()

/** 路由里的文章 id（假数据先共用一篇示例文章，等接详情接口后按这个 id 去取） */
const postId = computed(() => String(route.params.id ?? ''))

/* ---- 假数据：文章本体（标题 / 元信息 / 封面照抄 007 post.html） ---- */
const post = {
  title: '把交互做减法：一套让阅读沉下来的排版系统',
  categoryName: '设计系统',
  publishedAt: '2026 年 3 月 12 日',
  readMinutes: 12,
  viewCount: '3.2k',
  authorName: '林间',
  authorAvatarText: '林',
  cover: 'cover-a',
}

/* ---- 假数据：正文 Markdown 原文（照抄 007 post.html 的 <script type="text/markdown">） ---- */
const markdown = `这个站改到第四版的时候，我们做了一件很反直觉的事：不加任何东西，只做删除。删掉三分之一的分割线，删掉两套阴影，删掉所有毛玻璃，删掉右侧那个从来没被人点过的浮动工具条。然后数据变好了。

这篇不复述那些结论，只写过程——四版方案各自长什么样，为什么前三版都失败了，以及最后留下来的九条度量规则。

## 一、先数清楚要传递的信息

第一版的问题不是丑，是吵。一个列表页上同时存在六种视觉权重：分类色块、标题、摘要、作者、时间、阅读量，每一种都用了不同的字号、颜色和字重去强调自己。用户的眼睛没有落点。

我们把一屏之内所有「想要被看见」的元素列出来，一共 27 个。然后做一个很粗暴的练习：**给每个元素指定一个 1–5 的优先级，规定 5 分的元素不能超过 3 个。**

> 一屏之内，你只允许有三次大声说话的机会。剩下的全部用正常音量。

这一条筛掉了 19 个元素。它们没有消失，只是从「强调」降级成了「可读」——字号降一档，颜色降到次级灰，或者干脆并进同一行。

## 二、九条度量规则

剩下的部分，我们用九条规则约束住。它们都不复杂，但每一条都来自一次具体的争吵。

### 1–3：字号的三个台阶

整个站只有三个字号台阶：\`14\`、\`17\`、\`26\`。正文 14，标题 17，特稿大标题 26。没有 15，没有 16，没有「稍微大一点点」。

- **14px** — 正文、摘要、所有元信息
- **17px** — 列表标题、卡片标题
- **26px** — 仅用于每页最多一个的特稿标题

限制台阶的副作用是好的：当你只有三个选项，就不会再为「这个标题要不要 18px」开会。所有需要拉开层次的地方，改用**字重和颜色**解决。

### 4–6：行长与行高

中文正文的行长我们定在 34–38 个汉字之间。低于 32 会频繁换行、打断词组；高于 42 眼睛回行时会丢行。行高 1.86，段间距是行高的 1.12 倍。

\`\`\`css
.prose {
  font-size: 15px;
  line-height: 1.86;
  max-width: 38em;
}

.prose > * + * {
  margin-top: 1.12em;
}
\`\`\`

注意这里没有用 \`margin-bottom\`。用相邻兄弟选择器只给「非首个子元素」加上边距，可以避免容器底部多出一段空白——这个细节在卡片里尤其明显。

变量那边也是同一个思路，能收进一条就不要再拆：

\`\`\`css
:root {
  --gap: 24px;
  --radius: 14px;
  --line: #ececef;
}

.card {
  padding: var(--gap);
  border-radius: var(--radius);
  border: 1px solid var(--line);
}
\`\`\`

### 7–9：分隔线的数量

最后一组规则是关于线的。一屏之内最多两种线：实线用于「不同的区块」，虚线用于「同类的条目」。而且线的颜色必须比卡片边框更浅。

<figure>
  <div class="cover cv-e"></div>
  <figcaption>第四版首页：正文区域只有卡片边框和条目分隔两种线</figcaption>
</figure>

## 三、删掉之后发生了什么

改版上线四周，我们对比了前后各 30 天的数据。

| 指标 | 改版前 | 改版后 | 变化 |
| --- | --- | --- | --- |
| 平均停留时长 | 1 分 46 秒 | 2 分 11 秒 | +23.6% |
| 文章完读率 | 41.2% | 52.8% | +11.6pt |
| 滚动深度中位数 | 68% | 81% | +13pt |
| 首屏渲染时间 | 1.4s | 0.6s | −0.8s |

最后一行值得单独说。删掉毛玻璃和那两层嵌套的阴影之后，首屏渲染从 1.4 秒掉到 0.6 秒——这是纯视觉改版带来的性能收益，比我们之前做的三轮性能优化加起来还多。

统计口径写在一个很小的脚本里，跑完直接贴进文章：

\`\`\`js
const days = 30;
const before = { stay: 106, finish: 0.412, depth: 0.68 };
const after = { stay: 131, finish: 0.528, depth: 0.81 };

function delta(a, b) {
  return ((b - a) / a) * 100;
}

Object.keys(before).forEach((k) => {
  // 正数就是变好了
  console.log(k, delta(before[k], after[k]).toFixed(1) + "%");
});
\`\`\`

## 四、最后留下的东西

如果只能带走三句话：

1. 一屏之内只允许三次大声说话；
2. 字号只留三个台阶，其余靠字重和颜色；
3. 线只留两种，而且要比卡片边框更浅。

结构上也就三块，多一层都是负担：

\`\`\`html
<article class="card">
  <header class="card__head">最新文章</header>
  <div class="list">
    <article class="item">
      <h3 class="item__title">用 8 个变量撑起一套界面</h3>
      <p class="item__meta">设计系统 · 8 分钟</p>
    </article>
  </div>
</article>
\`\`\`

最后是发布。改完之后我给自己加了一条纪律——每次改样式都先跑一次全站校验，不为别的，就为了不让下一次改版推翻这次：

\`\`\`bash
# 检查断链、标签配平、灰阶是否被污染
node check.js && node links.js && node gray.js
\`\`\`

剩下的都是执行。执行本身不浪漫，但它决定了这一版能不能撑过下一次改版——到目前为止，它撑过了七个月，而且我们还没想改它。`

/** 目录：和正文用同一份 Markdown 算，h2 一级、h3 缩进（007: md.js 的 buildToc） */
const tocItems = computed(() => gblogMarkdown.toc(markdown))

/* ---- 假数据：标签（007 里都跳 tag.html） ---- */
const tags = [
  { id: 1, name: '排版' },
  { id: 2, name: '设计系统' },
  { id: 3, name: 'CSS' },
  { id: 4, name: '可读性' },
]

/* ---- 假数据：正文下方作者条 ---- */
const author = {
  id: 1,
  nickname: '林间',
  avatarText: '林',
  profile: '独立开发者，写前端也写关于前端的字。相信好看的东西是省出来的，不是加出来的。',
}

/* ---- 假数据：右栏作者卡 ---- */
const asideAuthor = {
  id: 1,
  nickname: '林间',
  avatarText: '林',
  role: '独立开发 · 排版与前端',
  bio: '写代码，也写关于代码的字。相信好看的东西是省出来的，不是加出来的。',
  articleCount: '128',
  followerCount: '3.2k',
  subscriberCount: '1.8k',
}

/* ---- 假数据：上一篇 / 下一篇（标题与 id 对齐归档页那两篇） ---- */
const prev = { id: 3, title: '为什么我把目录从侧边栏挪进了正文' }
const next = { id: 2, title: '中文长文的行高、字距与最佳行长' }

/* ---- 假数据：相关文章（前 5 篇） ---- */
const relatedPosts = [
  { id: 7, title: '写给三年后的自己：别再加动效了', views: '9.5k', categoryName: '随笔' },
  { id: 5, title: '首页改版复盘：删掉 60% 的元素之后', views: '6.8k', categoryName: '复盘' },
  { id: 3, title: '为什么我把目录从侧边栏挪进了正文', views: '4.1k', categoryName: '前端工程' },
  { id: 1, title: '用 8 个 CSS 变量撑起一整套界面', views: '3.2k', categoryName: '设计系统' },
  { id: 6, title: '静态博客的搜索，可以不用后端', views: '1.9k', categoryName: '前端工程' },
]

/* ---- 假数据：评论（照抄 007 post.html 的 4 条，其中 1 条是楼中楼回复） ---- */
const comments = ref<CommentItemData[]>([
  {
    id: 1,
    nickname: '周一舟',
    avatarText: '周',
    createdAt: '3 月 12 日 21:40',
    content:
      '「一屏之内只允许三次大声说话」这条我直接抄走了。我们组的后台页面就是每个人都想强调自己那块，最后整页都是红的。',
    likes: 12,
    replies: [
      {
        id: 2,
        nickname: '林间',
        avatarText: '林',
        createdAt: '3 月 12 日 22:05',
        content: '后台尤其需要这条。红黄绿三种状态色，一屏里出现五次以上就等于没有状态色。',
        replyToNickname: '周一舟',
        likes: 5,
      },
    ],
  },
  {
    id: 3,
    nickname: '阿澈',
    avatarText: '阿',
    createdAt: '3 月 13 日 09:12',
    content: '想请教一下表格那一段。手机上行长很短，横向表格基本没法看，你们是怎么处理的？',
    likes: 3,
  },
  {
    id: 4,
    nickname: '沈迟',
    avatarText: '沈',
    createdAt: '3 月 13 日 11:30',
    content:
      '补充一个细节：我们最后是把表格在窄屏转成了「一条一行」的键值对，而不是横向滚动。横向滚动在移动端几乎没人会用。',
    likes: 8,
  },
])

/* 007 里「关注」是跳登录页（未登录不能关注） */
function onFollow() {
  void router.push('/login')
}

/* 评论区点赞：CommentSection 内部先自己 ±1，这里把结果同步回父组件的这份数据 */
function findComment(list: CommentItemData[], id: number): CommentItemData | undefined {
  for (const item of list) {
    if (item.id === id) return item
    const hit = item.replies ? findComment(item.replies, id) : undefined
    if (hit) return hit
  }
  return undefined
}

function onLikeComment(comment: CommentItemData) {
  const target = findComment(comments.value, comment.id) ?? comment
  target.liked = !target.liked
  target.likes = Math.max((target.likes ?? 0) + (target.liked ? 1 : -1), 0)
}
</script>

<template>
  <div id="postView" :data-post-id="postId">
    <!-- 007: main.wrap.layout--post —— 两列居中（716 + 264，gap 36），≤1180 右栏收窄到 232，≤900 单列 -->
    <main
      class="mx-auto grid w-full max-w-[1240px] grid-cols-[minmax(0,716px)_264px] items-start justify-center gap-9 pt-[26px] pb-[60px] max-[1180px]:grid-cols-[minmax(0,1fr)_232px] max-[900px]:grid-cols-1 max-[900px]:px-4 max-[900px]:pt-[18px] max-[900px]:pb-12"
    >
      <!-- 左栏 -->
      <div>
        <article class="rounded-card border border-line bg-surface">
          <!-- 007: .article —— 头 / 正文 / 标签，竖向 13px 间距，26/32/20 内边距；≤900 收到 20/18/16 -->
          <div
            class="flex flex-col gap-[13px] px-8 pt-[26px] pb-5 max-[900px]:gap-[11px] max-[900px]:px-[18px] max-[900px]:pt-5 max-[900px]:pb-4"
          >
            <PostHeader :post="post" />
            <PostContent :content="markdown" />
            <PostTags :tags="tags" />
          </div>

          <AuthorBox :author="author" @follow="onFollow" />
          <PrevNextNav :prev="prev" :next="next" />
          <CommentSection
            title="评论"
            :count="4"
            :comments="comments"
            placeholder="说点什么…（演示页面，不会真的提交）"
            :form-first="true"
            @like="onLikeComment"
          />
        </article>
      </div>

      <!-- 右栏：吸顶 64+24（007: .stickycol），≤900 取消吸顶 -->
      <aside
        class="sticky top-[calc(64px+24px)] flex flex-col gap-[18px] max-[900px]:static"
        aria-label="目录与作者"
      >
        <PostToc :items="tocItems" />
        <AsideAuthorCard :author="asideAuthor" />
        <RelatedPosts :posts="relatedPosts" />
      </aside>
    </main>
  </div>
</template>
