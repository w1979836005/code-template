<script setup lang="ts">
/**
 * 首页右栏 - 每周一封信（订阅卡）
 * 007 参考：index.html 的 section.subscribe（深色卡 + 圆角光斑 + 邮箱输入 + 订阅按钮）
 * 假数据：提交后只在本地说一句「已订阅」，接口待接
 */
import { ref } from 'vue'

const email = ref('')
const subscribed = ref(false)

function onSubscribe() {
  if (!email.value.trim()) return
  subscribed.value = true
}
</script>

<template>
  <section
    class="relative overflow-hidden rounded-card bg-[linear-gradient(150deg,#2a2a30_0%,#141416_100%)] px-[18px] py-5 text-on-solid"
  >
    <!-- 右上角的圆角光斑 -->
    <span
      class="pointer-events-none absolute -top-[46px] -right-[46px] size-[132px] rounded-full bg-white/12"
      aria-hidden="true"
    ></span>

    <h3 class="relative mb-[5px] text-[17px] font-semibold">每周一封信</h3>
    <p class="relative mb-[13px] text-[14.5px] leading-[1.6] text-white/78">
      新文章、读到的好东西，以及一句这周的想法。不发广告，随时退出。
    </p>

    <form class="relative flex gap-1.5" novalidate @submit.prevent="onSubscribe">
      <input
        v-model="email"
        type="email"
        placeholder="你的邮箱"
        aria-label="邮箱地址"
        required
        class="h-[38px] min-w-0 flex-1 rounded-ctl border border-white/24 bg-white/14 px-[13px] text-[14.5px] text-on-solid outline-0 transition-[background-color,border-color] duration-180 placeholder:text-white/60 focus:border-white/45 focus:bg-white/22"
      />
      <button
        type="submit"
        class="h-[38px] rounded-ctl bg-white px-[15px] text-[14.5px] font-semibold text-[#101012] transition-[transform,background-color] duration-160 hover:bg-[#f4f4f6] active:scale-[0.97]"
      >
        订阅
      </button>
    </form>

    <p v-if="subscribed" class="relative mt-2.5 text-[13px] text-white/70">
      已订阅，感谢！下一封信见。
    </p>
  </section>
</template>
