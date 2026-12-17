<script setup lang="ts">
/**
 * 首页中栏 - 本期推荐（精选头条）
 * 007 参考：index.html 的 article.card.hero（.hero__body + .hero__cover）
 * 假数据：等接上精选/置顶接口后换成接口数据
 */
const post = {
  id: 1,
  flag: '本期推荐',
  title: '把交互做减法：一套让阅读沉下来的排版系统',
  desc: '删掉三分之一的分割线、两套阴影和所有毛玻璃之后，页面反而更好读了。这篇记录了我们在一个内容站上反复推翻的四版排版方案，以及最终留下来的九条度量规则。',
  authorName: '林间',
  authorAvatarText: '林',
  dateText: '3 月 12 日',
  minutes: 12,
}
</script>

<template>
  <article
    class="mb-5 grid grid-cols-[minmax(0,1fr)_258px] overflow-hidden rounded-card border border-line bg-surface max-[1180px]:grid-cols-[minmax(0,1fr)_280px] max-[900px]:grid-cols-1"
  >
    <div
      class="flex flex-col justify-center gap-3 px-7 pt-[26px] pb-6 max-[900px]:px-[18px] max-[900px]:py-5"
    >
      <!-- 小旗标 -->
      <span
        class="inline-flex h-[26px] items-center gap-1.5 self-start rounded-[6px] bg-ink px-2.5 text-[13px] font-semibold tracking-[0.06em] text-on-solid"
      >
        <svg class="i size-[11px]" aria-hidden="true">
          <path d="M12 3.2l1.9 5.4 5.4 1.9-5.4 1.9L12 17.8l-1.9-5.4L4.7 10.5l5.4-1.9z" />
        </svg>
        {{ post.flag }}
      </span>

      <h1
        class="font-serif text-[30px] leading-[1.34] font-bold tracking-[-0.012em] max-[900px]:text-[24px]"
      >
        <RouterLink :to="`/post/${post.id}`" class="transition-colors duration-160 hover:text-brand-ink">
          {{ post.title }}
        </RouterLink>
      </h1>

      <p
        class="max-w-[46em] font-serif text-[15.5px] leading-[1.72] text-ink-2 max-[900px]:hidden"
      >
        {{ post.desc }}
      </p>

      <div class="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[14.5px] text-ink-3">
        <span
          class="grid size-[22px] flex-none place-items-center rounded-full bg-[linear-gradient(135deg,#3d3d45,#18181a)] text-[10px] font-semibold text-on-solid"
        >
          {{ post.authorAvatarText }}
        </span>
        <span class="whitespace-nowrap">{{ post.authorName }}</span>
        <span class="text-ink-4">·</span>
        <span class="whitespace-nowrap">{{ post.dateText }}</span>
        <span class="text-ink-4">·</span>
        <span class="whitespace-nowrap">{{ post.minutes }} 分钟</span>

        <RouterLink
          :to="`/post/${post.id}`"
          class="ml-auto inline-flex items-center gap-[5px] text-[15px] font-medium whitespace-nowrap text-ink transition-[gap] duration-180 hover:gap-[9px]"
        >
          阅读全文
          <svg class="i size-[15px]" aria-hidden="true">
            <path d="M4.5 12h14" />
            <path d="M13 6.5l5.5 5.5L13 17.5" />
          </svg>
        </RouterLink>
      </div>
    </div>

    <!-- 封面（纯 CSS 渐变 + 网格纹理） -->
    <div
      class="cover-art cover-a relative min-h-[208px] max-[900px]:order-first max-[900px]:min-h-[156px]"
      role="img"
      aria-label="文章配图"
    ></div>
  </article>
</template>
