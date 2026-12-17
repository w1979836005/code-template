<script setup lang="ts">
/**
 * 首页左栏 - 作者卡
 * 007 参考：index.html 的 .card.author-card.author-card--rail
 * 假数据：等接上用户接口后换成接口数据
 */
const author = {
  avatarText: '高',
  name: '高桥凉介',
  tags: ['后端', '计算机'],
  bio: '写代码，也写关于代码的字。相信好看的东西是省出来的，不是加出来的。',
  stats: [
    { label: '文章', value: '128', to: '/posts' },
    { label: '标签', value: '17', to: '/tags' },
    { label: '订阅', value: '1.8k', to: '/guestbook' },
  ],
}
</script>

<template>
  <div
    class="flex flex-col gap-[11px] rounded-card border border-line bg-surface px-3.5 pt-[15px] pb-3.5 max-[900px]:hidden"
  >
    <!-- 头像 + 昵称 -->
    <div class="flex items-center gap-[9px]">
      <span
        class="grid size-[38px] flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#3d3d45,#18181a)] text-[15px] font-semibold text-on-solid"
      >
        {{ author.avatarText }}
      </span>
      <div class="text-[15px] font-semibold">{{ author.name }}</div>
    </div>

    <!-- 身份标签 -->
    <div class="flex flex-wrap gap-1.5">
      <span
        v-for="tag in author.tags"
        :key="tag"
        class="inline-flex h-[26px] items-center rounded-tag bg-brand-soft px-2.5 text-[13.5px] font-medium tracking-[0.02em] text-ink"
      >
        {{ tag }}
      </span>
    </div>

    <p class="font-serif text-[13px] leading-[1.68] text-ink-2">{{ author.bio }}</p>

    <!-- 统计：文章 / 标签 / 订阅 -->
    <div class="flex gap-2.5 text-[12px] text-ink-3">
      <RouterLink
        v-for="item in author.stats"
        :key="item.label"
        :to="item.to"
        class="transition-colors duration-160 hover:text-ink"
      >
        <b class="block text-[15px] font-semibold tracking-[-0.01em] text-ink">{{ item.value }}</b>
        {{ item.label }}
      </RouterLink>
    </div>

    <!-- 关注 + 关于 / 友链 -->
    <div class="flex items-center gap-1.5">
      <RouterLink
        to="/login"
        class="inline-flex h-[30px] items-center rounded-ctl bg-brand px-[15px] text-sm font-medium text-on-solid transition-colors duration-180 hover:bg-brand-ink"
      >
        关注
      </RouterLink>
      <RouterLink
        to="/about"
        aria-label="关于本站"
        title="关于本站"
        class="grid size-[30px] place-items-center rounded-ctl border border-line-2 text-ink-2 transition-colors duration-180 hover:bg-hover hover:text-ink"
      >
        <svg class="i" aria-hidden="true">
          <circle cx="12" cy="12" r="8.6" />
          <path d="M12 11v5.6" />
          <path d="M12 7.7v.1" />
        </svg>
      </RouterLink>
      <RouterLink
        to="/links"
        aria-label="友链"
        title="友链"
        class="grid size-[30px] place-items-center rounded-ctl border border-line-2 text-ink-2 transition-colors duration-180 hover:bg-hover hover:text-ink"
      >
        <svg class="i" aria-hidden="true">
          <rect x="3.4" y="3.4" width="7.2" height="7.2" rx="1.6" />
          <rect x="13.4" y="3.4" width="7.2" height="7.2" rx="1.6" />
          <rect x="13.4" y="13.4" width="7.2" height="7.2" rx="1.6" />
          <rect x="3.4" y="13.4" width="7.2" height="7.2" rx="1.6" />
        </svg>
      </RouterLink>
    </div>
  </div>
</template>
