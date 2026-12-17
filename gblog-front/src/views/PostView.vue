<script setup lang="ts">
// 文章详情页（007: post.html）：左栏 正文卡（头/正文/标签）+ 作者条 + 上下篇 + 评论区；右栏 目录 / 作者卡 / 相关文章
import PostHeader from '@/components/post/PostHeader.vue'
import PostContent from '@/components/post/PostContent.vue'
import PostTags from '@/components/post/PostTags.vue'
import AuthorBox from '@/components/post/AuthorBox.vue'
import PrevNextNav from '@/components/post/PrevNextNav.vue'
import PostToc from '@/components/post/PostToc.vue'
import AsideAuthorCard from '@/components/post/AsideAuthorCard.vue'
import RelatedPosts from '@/components/post/RelatedPosts.vue'
import CommentSection from '@/components/common/CommentSection.vue'
</script>

<template>
  <div id="postView">
    <main class="wrap layout--post">
      <div>
        <article class="card">
          <PostHeader />
          <PostContent />
          <PostTags />
        </article>
        <AuthorBox />
        <PrevNextNav />
        <CommentSection />
      </div>

      <aside class="stickycol">
        <PostToc />
        <AsideAuthorCard />
        <RelatedPosts />
      </aside>
    </main>
  </div>
</template>
