<script setup lang="ts">
/**
 * 首页（007: index.html）
 * 三栏布局：左栏 作者卡 / 分类 / 标签；中栏 本期推荐 + 最新文章流；右栏 热门文章 / 订阅 / 归档
 * 说明：GlobalHeader / GlobalFooter 还没接（等 header/footer 组件实现后再包一层 BasicLayout）
 */
import UserProfileCard from '@/components/home/UserProfileCard.vue'
import Category from '@/components/home/Category.vue'
import Tag from '@/components/home/Tag.vue'
import RecommendPostCard from '@/components/home/RecommendPostCard.vue'
import PostListCard from '@/components/home/PostListCard.vue'
import HotPostCard from '@/components/home/HotPostCard.vue'
import SubscriptionCard from '@/components/home/SubscriptionCard.vue'
import ArchiveCard from '@/components/home/ArchiveCard.vue'
</script>

<template>
  <div id="homeView">
    <main
      class="mx-auto grid w-full max-w-[1240px] grid-cols-[204px_minmax(0,1fr)_292px] items-start gap-6 pt-6 pb-16 max-[1180px]:grid-cols-[190px_minmax(0,1fr)] max-[900px]:grid-cols-1 max-[900px]:gap-4 max-[900px]:px-4 max-[900px]:pt-4 max-[900px]:pb-12"
    >
      <!-- 左栏 -->
      <aside
        class="sticky top-[72px] flex flex-col gap-[22px] max-[900px]:static max-[900px]:flex-row max-[900px]:items-center max-[900px]:gap-3 max-[900px]:overflow-x-auto max-[900px]:pb-0.5 max-[900px]:[scrollbar-width:none]"
        aria-label="侧栏"
      >
        <UserProfileCard />
        <Category />
        <Tag />
      </aside>

      <!-- 中栏 -->
      <div>
        <RecommendPostCard />
        <PostListCard />
      </div>

      <!-- 右栏（≤1180 隐藏） -->
      <aside class="sticky top-[72px] flex flex-col gap-[22px] max-[1180px]:hidden" aria-label="侧边栏">
        <HotPostCard />
        <SubscriptionCard />
        <ArchiveCard />
      </aside>
    </main>
  </div>
</template>
