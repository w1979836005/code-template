<script setup lang="ts">
/**
 * 404 页（007: 404.html）
 * 骨架：main.wrap.layout--narrow > .err（大号 404 + 文案 + 三个按钮）+ .widehead「也许你想看」+ .arc__items 紧凑列表
 * 说明：404.html 里 .err 用了内联 padding: 64px 0 56px，盖掉基础的 96/24/104，这里按内联后的尺寸还原
 * 假数据：等接上推荐接口后换成接口数据
 */
import ArcList from '@/components/common/ArcList.vue'

const suggestions = [
  { id: 1, date: '03-12', title: '用 8 个 CSS 变量撑起一整套界面', categoryName: '设计系统' },
  { id: 2, date: '03-09', title: '中文长文的行高、字距与最佳行长', categoryName: '阅读体验' },
  { id: 3, date: '03-05', title: '为什么我把目录从侧边栏挪进了正文', categoryName: '前端工程' },
  { id: 4, date: '02-28', title: '首页改版复盘：删掉 60% 的元素之后', categoryName: '复盘' },
]
</script>

<template>
  <div id="notFoundView">
    <main
      class="mx-auto w-full max-w-[720px] px-6 pt-[34px] pb-16 max-[900px]:px-[18px] max-[900px]:pt-6 max-[900px]:pb-12"
    >
      <!-- 007: .err + .err__code / .err__acts -->
      <div class="flex flex-col items-center justify-center gap-3.5 pt-16 pb-14 text-center">
        <div class="font-serif text-[108px] leading-none font-bold tracking-[-0.055em]">404</div>
        <h1 class="font-serif text-[20px] font-semibold">这个页面不存在</h1>
        <p class="max-w-[42ch] font-serif text-[15.5px] leading-[1.78] text-ink-2">
          可能是链接过期了，也可能是文章被删掉了——我一向不太留情面。
        </p>
        <div class="mt-1 flex flex-wrap justify-center gap-[9px]">
          <RouterLink
            to="/"
            class="inline-flex h-[37px] items-center justify-center gap-1.5 rounded-ctl bg-ink px-[17px] text-[15px] font-medium whitespace-nowrap text-on-solid transition-colors duration-[180ms] ease-soft hover:bg-brand-ink active:scale-[0.975]"
          >
            回到首页
          </RouterLink>
          <RouterLink
            to="/archive"
            class="inline-flex h-[37px] items-center justify-center gap-1.5 rounded-ctl border border-line-2 bg-surface px-[17px] text-[15px] font-medium whitespace-nowrap text-ink-2 transition-colors duration-[180ms] ease-soft hover:border-ink-4 hover:text-ink active:scale-[0.975]"
          >
            归档
          </RouterLink>
          <RouterLink
            to="/search"
            class="inline-flex h-[37px] items-center justify-center gap-1.5 rounded-ctl border border-line-2 bg-surface px-[17px] text-[15px] font-medium whitespace-nowrap text-ink-2 transition-colors duration-[180ms] ease-soft hover:border-ink-4 hover:text-ink active:scale-[0.975]"
          >
            搜索一下
          </RouterLink>
        </div>
      </div>

      <!-- 007: .widehead -->
      <div class="mt-[34px] mb-4 flex items-baseline gap-2.5">
        <h2 class="font-serif text-[18px] font-semibold tracking-[-0.01em]">也许你想看</h2>
      </div>

      <ArcList :items="suggestions" />
    </main>
  </div>
</template>
