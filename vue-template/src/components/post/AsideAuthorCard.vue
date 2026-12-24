<script setup lang="ts">
/**
 * 文章详情 - 右栏作者卡
 * 007 参考：post.html 的 aside.stickycol > section.card.widget.author-card
 * 结构：头像 / 名字 / 角色 / 简介 / 统计（文章 · 关注 · 订阅）/ 关注作者按钮
 * 说明：007 里「关注作者」是跳登录页的链接（未登录不能关注），这里用 RouterLink 跳 /login
 */
interface AsideAuthorData {
  id: number
  nickname: string
  avatarText: string
  /** 角色行，例如「独立开发 · 排版与前端」 */
  role: string
  bio: string
  articleCount: string
  followerCount: string
  subscriberCount: string
}

defineProps<{ author: AsideAuthorData }>()
</script>

<template>
  <!-- 007: section.card.widget.author-card（widget 内边距 18/18/16 + 竖向 gap 10） -->
  <section
    class="flex flex-col gap-2.5 rounded-card border border-line bg-surface px-[18px] pt-[18px] pb-4"
  >
    <div class="flex items-center gap-[11px]">
      <span
        class="avatar-grad grid size-[42px] flex-none place-items-center rounded-full text-[14px] font-semibold"
      >
        {{ author.avatarText }}
      </span>
      <div class="min-w-0">
        <div class="flex items-center gap-[5px] text-[16px] font-semibold">
          {{ author.nickname }}
        </div>
        <div class="text-[14px] text-ink-3">{{ author.role }}</div>
      </div>
    </div>

    <p class="text-[14.5px] leading-[1.68] text-ink-2">{{ author.bio }}</p>

    <!-- 统计：上边框 + 三列（数字 16px 加粗，标签 14px 灰） -->
    <div class="flex gap-[18px] border-t border-line pt-2.5 pb-0.5 text-[14px] text-ink-3">
      <div>
        <b class="block text-[16px] font-semibold tracking-[-0.01em] text-ink">{{
          author.articleCount
        }}</b>
        文章
      </div>
      <div>
        <b class="block text-[16px] font-semibold tracking-[-0.01em] text-ink">{{
          author.followerCount
        }}</b>
        关注
      </div>
      <div>
        <b class="block text-[16px] font-semibold tracking-[-0.01em] text-ink">{{
          author.subscriberCount
        }}</b>
        订阅
      </div>
    </div>

    <RouterLink
      to="/login"
      class="inline-flex h-[37px] w-full items-center justify-center gap-1.5 rounded-ctl bg-brand px-[17px] text-[15px] font-medium whitespace-nowrap text-on-solid transition-[background-color,color,border-color,transform] duration-180 hover:bg-brand-ink active:scale-[0.975]"
    >
      <svg class="i size-[15px]" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5.4v13.2" />
        <path d="M5.4 12h13.2" />
      </svg>
      关注作者
    </RouterLink>
  </section>
</template>
