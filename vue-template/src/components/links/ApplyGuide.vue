<script setup lang="ts">
/**
 * 申请友链说明
 * 007 参考：links.html 的 .widehead（「申请友链」）+ 正文两段 + .codeblock（标题栏「友链信息」+ 复制按钮 + 本站信息）
 * 注意：项目里不能用 .prose（并行任务会往 main.css 加全局 .prose 规则），正文排版用 Tailwind 原子类还原：
 *       .prose 是 serif 17px / 行高 1.86 / ink，段间距 1.12em，代码块上下外边距 1.5em
 * 复制逻辑照 007 script.js 第 17 节：复制 code 文本，按钮 1.6s 内变「已复制」
 */
import { ref } from 'vue'

const codeText = [
  '名称：gblog',
  '地址：https://linjian.example',
  '描述：关于设计系统、前端工程与阅读体验的长期记录',
  '头像：https://linjian.example/avatar.png',
].join('\n')

const copied = ref(false)

/* 非安全上下文（http）里没有 navigator.clipboard，退回老办法 */
function legacyCopy(text: string) {
  const holder = document.createElement('textarea')
  holder.value = text
  holder.style.position = 'fixed'
  holder.style.opacity = '0'
  document.body.appendChild(holder)
  holder.select()
  try {
    document.execCommand('copy')
  } catch {
    /* 复制失败就只是不提示，不影响阅读 */
  }
  document.body.removeChild(holder)
}

async function handleCopy() {
  if (copied.value) return
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(codeText)
    } else {
      legacyCopy(codeText)
    }
  } catch {
    legacyCopy(codeText)
  }
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1600)
}
</script>

<template>
  <!-- 007: .widehead -->
  <div class="mt-[34px] mb-4 flex items-baseline gap-2.5">
    <h2 class="font-serif text-[18px] font-bold tracking-[-0.01em]">申请友链</h2>
  </div>

  <!-- 007: .prose（这里不用 .prose，排版用原子类还原） -->
  <div class="pt-1.5 font-serif text-[17px] leading-[1.86] text-ink">
    <p>
      欢迎交换链接。只要求三件事：内容原创且最近半年内有更新；没有弹窗广告和自动播放的声音；移动端能正常阅读。
    </p>
    <p class="mt-[1.12em]">
      把站点名称、地址、一句介绍和你的头像地址发到
      <code
        class="rounded-ctl border border-line bg-brand-soft px-[0.38em] py-[0.1em] font-mono text-[0.875em]"
        >hi@linjian.example</code
      >，我一般一周内回复。
    </p>

    <!-- 007: .codeblock —— 设计稿里本来就是固定深色底（#1e1f22 / #2b2d30 / #393b40），不跟随主题 -->
    <div class="mt-[1.5em] overflow-hidden rounded-inner border border-[#393b40] bg-[#1e1f22]">
      <!-- 007: .codeblock__bar -->
      <div
        class="flex h-[34px] items-center justify-between gap-2.5 border-b border-[#393b40] bg-[#2b2d30] pr-2 pl-3.5"
      >
        <span class="font-sans text-[11.5px] tracking-[0.1em] text-[#9da0a8] uppercase"
          >友链信息</span
        >
        <button
          type="button"
          aria-label="复制本站友链信息"
          class="h-6 rounded-ctl px-[9px] text-[12.5px] transition-colors duration-160 ease-soft"
          :class="
            copied ? 'text-[#6aab73]' : 'text-[#9da0a8] hover:bg-[#393b40] hover:text-[#dfe1e5]'
          "
          @click="handleCopy"
        >
          {{ copied ? '已复制' : '复制' }}
        </button>
      </div>

      <!-- 007: .codeblock pre -->
      <pre
        class="overflow-x-auto px-4 pt-3.5 pb-4 font-mono text-[14px] leading-[1.8] text-[#b0b2b8]"
      ><code>{{ codeText }}</code></pre>
    </div>
  </div>
</template>
