<script setup lang="ts">
/**
 * 全局页脚
 * 007 参考：index.html 的 footer.foot
 * 说明：按最新设计稿，页脚只保留 .foot-cols（六列导航）与 .foot-base（版权 / 备案），
 *      原来 .foot-top 的 logo、标语和社交图标已删除，不在这里还原
 */
const columns = [
  {
    title: '浏览',
    links: [
      { label: '首页', to: '/' },
      { label: '归档', to: '/archive' },
      { label: '全部文章', to: '/posts' },
      { label: '专题', to: '/topics' },
    ],
  },
  {
    title: '分类',
    links: [
      { label: '设计系统', to: '/category/1' },
      { label: '前端工程', to: '/category/2' },
      { label: '阅读体验', to: '/category/3' },
      { label: '全部分类', to: '/categories' },
    ],
  },
  {
    title: '互动',
    links: [
      { label: '说说', to: '/moments' },
      { label: '留言', to: '/guestbook' },
      { label: '友链', to: '/links' },
      { label: '登录', to: '/login' },
    ],
  },
  {
    title: '站内',
    links: [
      { label: '关于本站', to: '/about' },
      { label: '搜索', to: '/search' },
      { label: '全部标签', to: '/tags' },
      { label: 'RSS 订阅', to: '/' },
    ],
  },
  {
    title: '友链',
    links: [
      { label: '周一舟', to: '/links' },
      { label: '沈迟', to: '/links' },
      { label: '阿澈', to: '/links' },
      { label: '更多…', to: '/links' },
    ],
  },
  {
    title: '标签',
    links: [
      { label: 'CSS', to: '/tags' },
      { label: '排版', to: '/tags' },
      { label: '设计系统', to: '/tags' },
      { label: '全部标签', to: '/tags' },
    ],
  },
]
</script>

<template>
  <div id="globalFooter">
    <footer
      class="mt-[60px] border-t border-line-2 bg-bg pt-[46px] pb-[26px] max-[900px]:mt-10 max-[900px]:pt-[34px] max-[900px]:pb-[22px]"
    >
      <div class="mx-auto w-full max-w-[1240px] px-6 max-[900px]:px-4">
        <!-- 六列导航 -->
        <div
          class="grid grid-cols-6 gap-x-[22px] gap-y-[26px] border-b border-line py-[30px] max-[900px]:grid-cols-3 max-[900px]:gap-x-4 max-[900px]:gap-y-[22px] max-[900px]:py-6 max-[560px]:grid-cols-2"
        >
          <div v-for="column in columns" :key="column.title">
            <h4 class="mb-2.5 text-[13px] font-semibold tracking-[0.12em] text-ink-4">
              {{ column.title }}
            </h4>
            <RouterLink
              v-for="link in column.links"
              :key="link.label"
              :to="link.to"
              class="block py-1 text-[14.5px] text-ink-2 transition-[color,transform] duration-[220ms] ease-soft hover:translate-x-[3px] hover:text-ink"
            >
              {{ link.label }}
            </RouterLink>
          </div>
        </div>

        <!-- 版权 + 备案 -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 pt-6 text-[14px] text-ink-3 max-[900px]:flex-col max-[900px]:items-start max-[900px]:gap-1.5"
        >
          <p>© 2026 <b class="font-semibold text-ink">gblog</b> · 用一点耐心做的东西</p>
          <p class="text-[13.5px] text-ink-4">
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">
              京ICP备 2026000000 号-1
            </a>
            <span class="mx-1">·</span>
            <a href="https://beian.mps.gov.cn/" target="_blank" rel="noopener">
              京公网安备 11010502000000 号
            </a>
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>
