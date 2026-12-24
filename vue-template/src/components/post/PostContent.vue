<script setup lang="ts">
/**
 * 文章详情 - 正文
 * 007 参考：post.html 的 div.prose + md.js（md-core.js 编译器负责渲染与代码块）
 * 结构：gblogMarkdown.render(markdown) → .prose（排版样式在 assets/main.css 的 .prose 一节）
 * 代码块：编译器输出 .codeblock（语言标签 + 复制按钮），
 *         复制交互照 script.js 第 17 段：点「复制」→「已复制」+ is-done，1.6 秒后复原
 */
import { computed } from 'vue'
import { gblogMarkdown } from '@/utils/markdown'

const props = defineProps<{
  /** Markdown 原文 */
  content: string
}>()

const html = computed(() =>
  gblogMarkdown
    .render(props.content)
    /* 007 的 Markdown 里 <figure> 写的是 .cover / .cv-x，项目里对应 main.css 已有的 .cover-art / .cover-x */
    .replace(/class="cover cv-([a-f])"/g, 'class="cover-art cover-$1"'),
)

/* ---- 复制代码（007: script.js 第 17 段，clipboard 不可用时退回 textarea） ---- */
function legacyCopy(text: string) {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.top = '-1000px'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  try {
    document.execCommand('copy')
  } catch {
    /* 老浏览器兜底失败就算了，不打断阅读 */
  }
  document.body.removeChild(ta)
}

function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => legacyCopy(text))
  }
  legacyCopy(text)
  return Promise.resolve()
}

function onProseClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null
  const btn = target?.closest<HTMLButtonElement>('.codeblock__copy') ?? null
  if (!btn || btn.dataset.busy) return

  const code = btn.closest('.codeblock')?.querySelector('code') ?? null
  if (!code) return

  const label = btn.textContent ?? '复制'
  btn.dataset.busy = '1'
  void copyText(code.textContent ?? '').then(() => {
    btn.textContent = '已复制'
    btn.classList.add('is-done')
    window.setTimeout(() => {
      btn.textContent = label
      btn.classList.remove('is-done')
      delete btn.dataset.busy
    }, 1600)
  })
}
</script>

<template>
  <div class="prose" @click="onProseClick" v-html="html"></div>
</template>
