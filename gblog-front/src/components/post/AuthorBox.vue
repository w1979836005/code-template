<script setup lang="ts">
/**
 * 文章详情 - 正文下方的作者条
 * 007 参考：post.html 的 .authorbox（头像 / 作者名 / 简介 / 关注按钮）
 * 结构：46px 头像 + 名字与简介 + 右上角「关注」（007 里点它跳登录页，这里 emit 出去由页面决定）
 */
interface AuthorBoxData {
  id: number
  nickname: string
  avatarText: string
  profile: string
}

defineProps<{ author: AuthorBoxData }>()

const emit = defineEmits<{
  follow: [authorId: number]
}>()
</script>

<template>
  <!-- 007: .authorbox —— 浅灰底描边卡，18/32 外距；≤900 换成 16/18 且按钮换行 -->
  <div
    class="mx-8 mt-[18px] flex gap-3.5 rounded-inner border border-line bg-surface-2 px-5 py-[18px] max-[900px]:mx-[18px] max-[900px]:mt-4 max-[900px]:flex-wrap"
  >
    <span
      class="avatar-grad grid size-[46px] flex-none place-items-center rounded-full text-[17px] font-semibold"
    >
      {{ author.avatarText }}
    </span>
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-[5px] text-[16px] font-semibold">{{ author.nickname }}</div>
      <p class="mt-[5px] text-[14.5px] leading-[1.72] text-ink-2">{{ author.profile }}</p>
    </div>
    <button
      type="button"
      class="inline-flex h-[31px] flex-none items-center justify-center self-start rounded-ctl border border-line-2 bg-surface px-[13px] text-[14px] font-medium whitespace-nowrap text-ink-2 transition-[background-color,color,border-color,transform] duration-180 hover:border-ink-4 hover:text-ink active:scale-[0.975] ml-auto max-[900px]:ml-0"
      @click="emit('follow', author.id)"
    >
      关注
    </button>
  </div>
</template>
