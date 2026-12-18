<script setup lang="ts">
/**
 * 文章详情 - 右栏「相关文章」
 * 007 参考：post.html 的 aside.stickycol > section.card.widget（.widget__head + ol.rank）
 * 结构：widget__head（标题 + 查看全部）+ rank 排行列表（rank__no 两位序号 / rank__t 标题 / rank__s 阅读数 · 分类）
 * 说明：前两名的序号用墨黑（007: .rank li:nth-child(-n + 2) .rank__no）
 */
interface RelatedPost {
  id: number
  title: string
  /** 已格式化的阅读数，例如「9.5k」 */
  views: string
  /** 分类名（rank__s 里的后半截） */
  categoryName: string
}

defineProps<{ posts: RelatedPost[] }>()

function noOf(index: number) {
  return String(index + 1).padStart(2, '0')
}
</script>

<template>
  <!-- 007: section.card.widget（内边距 18/18/16） -->
  <section class="rounded-card border border-line bg-surface px-[18px] pt-[18px] pb-4">
    <div class="mb-3 flex items-center justify-between">
      <!-- 007 第 26 节：.widget__head h3 和正文标题一样走衬线 + 700 -->
      <h3 class="font-serif text-[15.5px] font-bold tracking-[-0.005em]">相关文章</h3>
      <RouterLink
        to="/posts"
        class="text-[14px] text-ink-3 transition-colors duration-160 hover:text-brand"
      >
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
          <!-- 序号：007 第 25 段把宽度收到 21px，前两名为墨黑 -->
          <span
            class="w-[21px] flex-none pt-px font-serif text-[13.5px] font-semibold [font-feature-settings:'lnum']"
            :class="index < 2 ? 'text-ink' : 'text-ink-4'"
          >
            {{ noOf(index) }}
          </span>
          <span>
            <!-- 标题：衬线 15px，最多两行，悬停变浅一档（007: .rank a:hover .rank__t） -->
            <span
              class="line-clamp-2 font-serif text-[15px] leading-[1.5] text-ink transition-colors duration-160 group-hover:text-brand-ink"
            >
              {{ post.title }}
            </span>
            <span class="mt-0.5 block text-[13.5px] text-ink-4">
              {{ post.views }} 次阅读 · {{ post.categoryName }}
            </span>
          </span>
        </RouterLink>
      </li>
    </ol>
  </section>
</template>
