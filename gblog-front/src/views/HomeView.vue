<script setup lang="ts">
/**
 * 首页（007: index.html）
 * 三栏布局：左栏 作者卡 / 分类 / 标签；中栏 本期推荐 + 最新文章流；右栏 热门文章 / 订阅 / 归档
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
    <main class="wrap layout">
      <aside class="rail rail--left">
        <UserProfileCard />
        <Category />
        <Tag />
      </aside>

      <div>
        <RecommendPostCard />
        <PostListCard />
      </div>

      <aside class="rail rail--right">
        <HotPostCard />
        <SubscriptionCard />
        <ArchiveCard />
      </aside>
    </main>
  </div>
</template>
