<script setup lang="ts">
/**
 * 写作台未登录门禁
 * 007 参考：write.html 的 section.wr-gate-wrap#wrGate + write.css 的 .wr-gate-wrap / .wr-gate
 * 结构：logo + 卡片（图标 / 标题 / 说明 / 「登录 / 注册」按钮 / 演示账号提示）+ 返回首页
 * 显示规则：未登录显示，登录后自动消失（登录弹窗由 App.vue 全局挂载，这里只负责打开它）
 */
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <!-- 007: section.wr-gate-wrap#wrGate（整页锁一屏，内容太高时自己内部滚动） -->
  <section
    v-if="!auth.isLoggedIn"
    class="flex h-full flex-col items-center justify-center gap-5 overflow-y-auto px-5 py-10 max-[900px]:px-4 max-[900px]:py-6"
  >
    <!-- 007: .logo.wr-gate__logo -->
    <RouterLink to="/" class="inline-flex flex-none items-center gap-2">
      <svg class="logo-mark size-[22px] flex-none" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 1.6l2.5 7.9 7.9 2.5-7.9 2.5L12 22.4l-2.5-7.9L1.6 12l7.9-2.5z" />
        <circle cx="12" cy="12" r="2.6" opacity=".9" />
      </svg>
      <span class="text-[18px] font-bold tracking-[-0.01em]">gblog</span>
    </RouterLink>

    <!-- 007: .card.wr-gate -->
    <div
      class="flex w-[min(440px,100%)] flex-col items-center gap-3 rounded-card border border-line bg-surface px-8 pt-[34px] pb-[30px] text-center max-[900px]:px-5 max-[900px]:pt-[26px] max-[900px]:pb-6"
    >
      <!-- 007: .wr-gate__icon -->
      <span
        class="grid size-[46px] place-items-center rounded-full bg-brand-soft text-ink"
        aria-hidden="true"
      >
        <svg class="i size-5" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.5 20H21" />
          <path d="M16.6 3.6a2.1 2.1 0 0 1 3 3L7.4 18.8 3 20l1.2-4.4z" />
        </svg>
      </span>

      <h1 class="font-serif text-[24px] font-bold tracking-[-0.018em]">登录后开始写文章</h1>
      <p class="max-w-[34ch] text-[15px] leading-[1.75] text-ink-2">
        写作台是沉浸式的：只有一个编辑区，Markdown 边写边渲染，内容自动保存。
      </p>

      <!-- 007: .btn.btn--dark#wrLogin（高 40，左右 22） -->
      <button
        type="button"
        class="mt-1.5 inline-flex h-10 items-center justify-center gap-1.5 rounded-ctl bg-ink px-[22px] text-[15px] font-medium whitespace-nowrap text-on-solid transition-colors duration-180 hover:bg-brand-ink active:scale-[0.975]"
        @click="auth.open('login')"
      >
        登录 / 注册
      </button>

      <!-- 007: .wr-gate__tip -->
      <span class="text-[13px] text-ink-4">演示账号 admin · 密码 123456</span>
    </div>

    <!-- 007: .wr-gate__back（箭头旋转 180°） -->
    <RouterLink
      to="/"
      class="inline-flex items-center gap-1.5 text-[14px] text-ink-3 transition-colors duration-160 hover:text-ink"
    >
      <svg class="i size-[15px] rotate-180" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 12h14" />
        <path d="M13 6.5l5.5 5.5L13 17.5" />
      </svg>
      返回首页
    </RouterLink>
  </section>
</template>
