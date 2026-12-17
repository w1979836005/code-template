<script setup lang="ts">
/**
 * 首页右栏 - 热门文章
 * 007 参考：index.html 的 section.card.widget（.widget__head「热门文章 / 查看全部」+ ol.rank）
 * 假数据：等接上阅读量排行接口后换成接口数据
 */
const posts = [
  { id: 6, title: '写给三年后的自己：别再加动效了', meta: '9.5k 次阅读 · 随笔' },
  { id: 4, title: '首页改版复盘：删掉 60% 的元素之后', meta: '6.8k 次阅读 · 复盘' },
  { id: 3, title: '为什么我把目录从侧边栏挪进了正文', meta: '4.1k 次阅读 · 前端工程' },
  { id: 1, title: '用 8 个 CSS 变量撑起一整套界面', meta: '3.2k 次阅读 · 设计系统' },
  { id: 5, title: '静态博客的搜索，可以不用后端', meta: '1.9k 次阅读 · 前端工程' },
]
</script>

<template>
  <section class="rounded-card border border-line bg-surface px-[18px] pt-[18px] pb-4">
    <div class="mb-3 flex items-center justify-between">
      <h3 class="font-serif text-[15.5px] font-semibold tracking-[-0.005em]">热门文章</h3>
      <RouterLink to="/posts" class="text-sm text-ink-3 transition-colors duration-160 hover:text-brand">
        查看全部
      </RouterLink>
    </div>

    <ol class="flex flex-col">
      <li
        v-for="(post, index) in posts"
        :key="post.id"
        class="flex gap-2.5 border-b border-dashed border-line py-[9px] last:border-b-0 last:pb-0"
      >
        <RouterLink :to="`/post/${post.id}`" class="group flex w-full gap-2.5">
          <span
            class="w-[21px] flex-none pt-px font-serif text-[13.5px] font-semibold"
            :class="index < 2 ? 'text-ink' : 'text-ink-4'"
          >
            {{ String(index + 1).padStart(2, '0') }}
          </span>
          <span class="min-w-0">
            <span
              class="line-clamp-2 font-serif text-[15px] leading-[1.5] text-ink transition-colors duration-160 group-hover:text-brand-ink"
            >
              {{ post.title }}
            </span>
            <span class="mt-0.5 block text-[13.5px] text-ink-4">{{ post.meta }}</span>
          </span>
        </RouterLink>
      </li>
    </ol>
  </section>
</template>
