<script setup lang="ts">
/**
 * 写作台编辑器（编辑 + 预览合一）
 * 007 参考：write.html 的 .wr-editor#wrEditor + .wr-foot + write.js 的 markdownToEditor / editorToMarkdown
 * 结构：一个 contenteditable（Markdown 边写边渲染）+ 底部状态条（保存状态 · 字数 · 复制 HTML / 复制 Markdown / 下载 .md）
 * 说明：.card.wr-main 的外壳（卡片 + flex 列）在 WriteView，工具条是它的上一个兄弟节点；
 *      正文排版全用 Tailwind 原子类（[&_h1]:… 这类）写在 <template> 里，不用 .prose（main.css 里那份是另一处在用）
 * 假数据：草稿来自 localStorage gblog-drafts，等接上草稿接口后换成接口数据
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gblogMarkdown } from '@/utils/markdown'
import {
  blockOf,
  caretTo,
  clearBeforeCaret,
  convertBlock,
  convertToList,
  textBeforeCaret,
  useWriteStore,
} from '@/stores/write'

const store = useWriteStore()
const editorEl = ref<HTMLElement | null>(null)

/* ===================== 小工具 ===================== */

/** Markdown 块首避让：别让正文以 Markdown 语法字符开头被当成语法（007: escMd） */
function escMd(text: string): string {
  return String(text).replace(/^([#>*+-]|\d+\.)/, '\\$1')
}

function inlineMarks(node: Node, mark: string): string {
  const inner = inlineMd(node)
  if (!inner.trim()) return inner
  const trail = /\s+$/.exec(inner)
  return mark + inner.replace(/\s+$/, '') + mark + (trail?.[0] ?? '')
}

/* ===================== 编辑区 DOM ⇄ Markdown（007: inlineMd / listToMd / tableToMd / blockMd） ===================== */

function inlineMd(node: Node): string {
  let out = ''
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) {
      out += n.textContent ?? ''
      return
    }
    if (n.nodeType !== 1) return
    const el = n as HTMLElement
    const tag = el.tagName.toLowerCase()
    if (tag === 'strong' || tag === 'b') {
      out += inlineMarks(el, '**')
    } else if (tag === 'em' || tag === 'i') {
      out += inlineMarks(el, '*')
    } else if (tag === 'del' || tag === 's' || tag === 'strike') {
      out += inlineMarks(el, '~~')
    } else if (tag === 'code') {
      out += '`' + (el.textContent ?? '') + '`'
    } else if (tag === 'a') {
      out += '[' + inlineMd(el) + '](' + (el.getAttribute('href') || '') + ')'
    } else if (tag === 'img') {
      out += '![' + (el.getAttribute('alt') || '') + '](' + (el.getAttribute('src') || '') + ')'
    } else if (tag === 'br') {
      out += '  \n'
    } else if (tag === 'input' || tag === 'ul' || tag === 'ol') {
      /* 勾选框和子列表单独处理，不当正文文字 */
    } else {
      out += inlineMd(el)
    }
  })
  return out
}

function listToMd(list: Element, ordered: boolean, depth: number): string {
  const pad = '  '.repeat(depth)
  const rows: string[] = []
  let n = 0
  Array.from(list.children).forEach((li) => {
    if (li.tagName !== 'LI') return
    n += 1
    const box =
      Array.from(li.children).find(
        (child): child is HTMLInputElement =>
          child.tagName === 'INPUT' && (child as HTMLInputElement).type === 'checkbox',
      ) ?? null
    const nested = Array.from(li.children).filter(
      (child) => child.tagName === 'UL' || child.tagName === 'OL',
    )

    const prefix = ordered ? n + '. ' : box ? (box.checked ? '- [x] ' : '- [ ] ') : '- '
    rows.push(pad + prefix + inlineMd(li).trim())

    nested.forEach((sub) => {
      rows.push(listToMd(sub, sub.tagName === 'OL', depth + 1))
    })
  })
  return rows.join('\n')
}

function tableToMd(table: Element): string {
  const out: string[] = []
  Array.from(table.querySelectorAll('tr')).forEach((tr, i) => {
    const cells = Array.from(tr.children).map((c) => inlineMd(c).trim().replace(/\n/g, ' '))
    out.push('| ' + cells.join(' | ') + ' |')
    if (i === 0) {
      out.push('| ' + cells.map(() => '---').join(' | ') + ' |')
    }
  })
  return out.join('\n')
}

function blockMd(node: Node): string {
  if (node.nodeType === 3) {
    const t = (node.textContent ?? '').replace(/^\s+|\s+$/g, '')
    return t ? escMd(t) : ''
  }
  if (node.nodeType !== 1) return ''
  const el = node as HTMLElement
  const tag = el.tagName.toLowerCase()

  const level = /^h([1-6])$/.exec(tag)
  if (level) {
    const hashes = '#'.repeat(parseInt(level[1] ?? '1', 10))
    return hashes + ' ' + inlineMd(el).trim()
  }
  if (tag === 'p' || tag === 'div') return inlineMd(el).trim()
  if (tag === 'hr') return '---'
  if (tag === 'blockquote') {
    const inner = editorToMarkdown(el)
    if (!inner) return ''
    return inner
      .split('\n')
      .map((line) => (line ? '> ' + line : '>'))
      .join('\n')
  }
  if (tag === 'pre') {
    const lang = el.getAttribute('data-lang') || ''
    const code = (el.textContent ?? '').replace(/\n+$/, '')
    return '```' + lang + '\n' + code + '\n```'
  }
  if (tag === 'ul' || tag === 'ol') return listToMd(el, tag === 'ol', 0)
  if (tag === 'table') return tableToMd(el)
  if (tag === 'figure' || tag === 'img' || tag === 'iframe') return el.outerHTML
  if (tag === 'br') return ''
  return inlineMd(el).trim()
}

function editorToMarkdown(root: HTMLElement): string {
  const out: string[] = []
  root.childNodes.forEach((node) => {
    const md = blockMd(node)
    if (md && md !== '') out.push(md)
  })
  return out
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+$/, '')
}

/* ===================== Markdown → 编辑区 DOM（007: markdownToEditor） ===================== */

function markdownToEditor(md: string): string {
  if (!md || !String(md).trim()) return ''
  const box = document.createElement('div')
  box.innerHTML = gblogMarkdown.render(md)

  /* 代码块换成可编辑的 pre（md-core 编出来的是带工具条的 .codeblock） */
  box.querySelectorAll('.codeblock').forEach((cb) => {
    const pre = document.createElement('pre')
    const lang = cb.getAttribute('data-lang') || ''
    if (lang) pre.setAttribute('data-lang', lang)
    const code = cb.querySelector('code')
    pre.textContent = code ? code.textContent : ''
    cb.parentNode?.replaceChild(pre, cb)
  })

  /* 待办勾选框解禁 */
  box.querySelectorAll('input.taskbox').forEach((input) => input.removeAttribute('disabled'))

  /* 锚点 id 会跟正文撞，去掉 */
  box.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))

  return box.innerHTML
}

/* ===================== 序列化 / 状态 / 字数 ===================== */

function serialize(): string {
  const el = editorEl.value
  return el ? editorToMarkdown(el) : ''
}

const statsText = ref('0 字 · 0 行 · 0 个标题 · 约 0 分钟')

function refreshStats(): void {
  const st = gblogMarkdown.stats(serialize())
  statsText.value =
    st.chars + ' 字 · ' + st.lines + ' 行 · ' + st.headings + ' 个标题 · 约 ' + st.minutes + ' 分钟'
}

let statsTimer = 0

function scheduleStats(): void {
  window.clearTimeout(statsTimer)
  statsTimer = window.setTimeout(refreshStats, 180)
}

/** 007: markDirty —— 把 DOM 序列化回 store（顺带触发自动保存），再刷字数 */
function commit(): void {
  store.setContent(serialize())
  scheduleStats()
}

/** 007: fillForm —— 把 store 里的 Markdown 灌进编辑区 */
function fillFromDraft(): void {
  const el = editorEl.value
  if (!el) return
  el.innerHTML = markdownToEditor(store.draft.content || '')
  refreshStats()
}

/* ===================== 键盘：Markdown 快捷输入 / 回车 / 快捷键 ===================== */

/** 行首敲 Markdown 语法 + 空格，就地变成对应格式（007: tryMarkdownShortcut） */
function tryMarkdownShortcut(event: KeyboardEvent): boolean {
  if (event.key !== ' ') return false
  const el = editorEl.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount || !sel.isCollapsed) return false
  const block = blockOf(el, sel.anchorNode)
  if (!block || block.tagName !== 'P') return false

  const typed = textBeforeCaret(block)
  if (!typed || typed !== block.textContent) return false

  let done = true

  if (/^#{1,6}$/.test(typed)) {
    clearBeforeCaret(block)
    convertBlock(block, 'H' + typed.length)
  } else if (/^[-*]$/.test(typed)) {
    clearBeforeCaret(block)
    convertToList(block, false)
  } else if (typed === '1.') {
    clearBeforeCaret(block)
    convertToList(block, true)
  } else if (typed === '>') {
    clearBeforeCaret(block)
    convertBlock(block, 'BLOCKQUOTE')
  } else if (/^```[\w-]*$/.test(typed)) {
    const lang = typed.slice(3)
    clearBeforeCaret(block)
    const pre = convertBlock(block, 'PRE')
    if (pre && lang) pre.setAttribute('data-lang', lang)
  } else if (typed === '[]') {
    clearBeforeCaret(block)
    const ul = document.createElement('ul')
    ul.className = 'tasklist'
    const li = document.createElement('li')
    const cb = document.createElement('input')
    cb.type = 'checkbox'
    cb.className = 'taskbox'
    li.appendChild(cb)
    li.appendChild(document.createTextNode(' '))
    ul.appendChild(li)
    block.parentNode?.replaceChild(ul, block)
    caretTo(li, false)
  } else {
    done = false
  }

  if (done) commit()
  return done
}

/** 标题 / 引用里回车，新起一个普通段落（007: handleEnter） */
function handleEnter(event: KeyboardEvent): boolean {
  if (event.shiftKey || event.metaKey || event.ctrlKey) return false
  const el = editorEl.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount || !sel.isCollapsed) return false
  const block = blockOf(el, sel.anchorNode)
  if (!block || !/^(H[1-6]|BLOCKQUOTE)$/.test(block.tagName)) return false

  event.preventDefault()
  const range = sel.getRangeAt(0)
  const p = document.createElement('p')
  const tail = document.createRange()
  tail.setStart(range.startContainer, range.startOffset)
  tail.setEnd(block, block.childNodes.length)
  p.appendChild(tail.extractContents())
  if (!p.firstChild) p.appendChild(document.createElement('br'))
  block.parentNode?.insertBefore(p, block.nextSibling)
  caretTo(p, true)
  commit()
  return true
}

function onKeydown(event: KeyboardEvent): void {
  if (tryMarkdownShortcut(event)) {
    event.preventDefault()
    return
  }
  if (handleEnter(event)) return

  const cmd = event.metaKey || event.ctrlKey
  if (!cmd) return
  const k = event.key.toLowerCase()
  if (k === 's') {
    event.preventDefault()
    store.persist(false)
  } else if (k === 'b') {
    event.preventDefault()
    store.runTool('bold')
  } else if (k === 'i') {
    event.preventDefault()
    store.runTool('italic')
  } else if (event.key === 'Enter') {
    event.preventDefault()
    store.requestPublish()
  }
}

/** 粘贴只收纯文本，别把外站样式带进来（007: paste） */
function onPaste(event: ClipboardEvent): void {
  const data = event.clipboardData
  if (!data) return
  const text = data.getData('text/plain')
  if (!text) return
  event.preventDefault()
  document.execCommand('insertText', false, text)
}

/* ===================== 复制 / 下载 ===================== */

function legacyCopy(text: string): void {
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
    /* 老浏览器 copy 命令不可用：算了 */
  }
  document.body.removeChild(ta)
}

function copyText(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => {
      legacyCopy(text)
    })
  }
  legacyCopy(text)
  return Promise.resolve()
}

function onCopyHtml(): void {
  void copyText(gblogMarkdown.render(serialize())).then(() => store.toast('HTML 已复制'))
}

function onCopyMd(): void {
  void copyText(serialize()).then(() => store.toast('Markdown 已复制'))
}

function download(name: string, text: string, type = 'text/markdown;charset=utf-8'): void {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.setTimeout(() => URL.revokeObjectURL(url), 1200)
}

function onDownload(): void {
  const name = (store.draft.title.trim() || '未命名文章').replace(/[\\/:*?"<>|]/g, '') + '.md'
  download(name, serialize())
  store.toast('已下载 ' + name)
}

/* ===================== 生命周期 ===================== */

/* 底部状态条的三种语气（007: .wr-state.is-dirty / .is-error） */
const stateClass = computed(() => {
  if (store.stateTone === 'dirty') return 'text-ink-3'
  if (store.stateTone === 'error') return 'text-ink'
  return 'text-ink-4'
})

onMounted(() => {
  const el = editorEl.value
  if (!el) return
  fillFromDraft()
  store.bindEditor(el, commit)
  el.focus()
})

onBeforeUnmount(() => {
  window.clearTimeout(statsTimer)
  store.bindEditor(null, null)
})

/* 换草稿（新建 / 打开草稿箱里的一条 / 删掉当前那篇）：重新灌一遍编辑区 */
watch(
  () => store.draft.id,
  () => {
    fillFromDraft()
    editorEl.value?.focus()
  },
)
</script>

<template>
  <!-- 007: .wr-editor.prose#wrEditor（正文排版用 [&_xxx]: 原子类写在下面，不用 .prose） -->
  <div
    ref="editorEl"
    class="min-h-0 flex-[1_1_auto] cursor-text overflow-x-hidden overflow-y-auto overscroll-contain px-[30px] pt-[26px] pb-10 font-serif text-[17px] leading-[1.86] text-ink outline-0 [overflow-wrap:anywhere] [scrollbar-color:var(--color-line-2)_transparent] [scrollbar-width:thin] max-[900px]:px-4 max-[900px]:pt-4 max-[900px]:pb-6 [&>*+*]:mt-[1.12em] [&_h1]:mt-[1.6em] [&_h1]:text-[27px] [&_h1]:leading-[1.35] [&_h1]:font-bold [&_h1]:tracking-[-0.02em] [&_h2]:mt-[2.1em] [&_h2]:text-[22px] [&_h2]:leading-[1.45] [&_h2]:font-bold [&_h2]:tracking-[-0.014em] [&_h3]:mt-[1.8em] [&_h3]:text-[18px] [&_h3]:leading-[1.5] [&_h3]:font-semibold [&_h4]:mt-[1.6em] [&_h4]:text-[17px] [&_h4]:leading-[1.5] [&_h4]:font-semibold [&_h4]:tracking-[-0.008em] [&_h5]:mt-[1.5em] [&_h5]:text-[15.5px] [&_h5]:leading-[1.55] [&_h5]:font-semibold [&_h6]:mt-[1.4em] [&_h6]:text-[14px] [&_h6]:leading-[1.6] [&_h6]:font-semibold [&_h6]:tracking-[0.02em] [&_h6]:text-ink-2 [&_a]:text-ink [&_a]:underline [&_a]:decoration-ink-4 [&_a]:underline-offset-[3px] [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-none [&_ul]:pl-[1.35em] [&_ol]:pl-[1.35em] [&_li+li]:mt-[0.35em] [&_ul_li]:relative [&_ul_li]:before:absolute [&_ul_li]:before:top-[0.78em] [&_ul_li]:before:-left-[0.92em] [&_ul_li]:before:size-1 [&_ul_li]:before:rounded-full [&_ul_li]:before:bg-ink-4 [&_ul_li]:before:content-[''] [&_li:has(input.taskbox)]:before:hidden [&_ol_li]:marker:text-ink-4 [&_blockquote]:my-[1.7em] [&_blockquote]:border-l-2 [&_blockquote]:border-ink [&_blockquote]:py-1 [&_blockquote]:pl-[18px] [&_blockquote]:text-ink-2 [&_blockquote_p]:m-0 [&_code]:rounded-ctl [&_code]:border [&_code]:border-line [&_code]:bg-brand-soft [&_code]:px-[0.38em] [&_code]:py-[0.1em] [&_code]:font-mono [&_code]:text-[0.875em] [&_pre]:mt-[1.4em] [&_pre]:overflow-x-auto [&_pre]:rounded-inner [&_pre]:bg-ink [&_pre]:px-[18px] [&_pre]:py-4 [&_pre]:text-[14.5px] [&_pre]:leading-[1.78] [&_pre]:text-on-solid [&_pre_code]:border-0! [&_pre_code]:bg-transparent! [&_pre_code]:p-0! [&_pre_code]:[font-size:inherit]! [&_hr]:my-[2.3em] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line [&_img]:my-[1.4em] [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-inner [&_table]:w-full [&_table]:border-collapse [&_table]:text-[15px] [&_th]:border-b [&_th]:border-line [&_th]:bg-surface-2 [&_th]:px-3 [&_th]:py-[9px] [&_th]:text-left [&_th]:text-[13.5px] [&_th]:font-semibold [&_th]:tracking-[0.05em] [&_th]:text-ink-3 [&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-[9px] [&_td]:text-left [&_input]:mr-[7px] [&_input]:align-[-1px] [&_input]:accent-ink-3 empty:before:text-[15.5px] empty:before:text-ink-4 empty:before:content-[attr(data-placeholder)]"
    contenteditable="true"
    role="textbox"
    aria-multiline="true"
    aria-label="正文，支持 Markdown"
    spellcheck="false"
    data-placeholder="直接写就行：# 标题、- 列表、**加粗**、``` 代码块 ``` 都会边写边渲染"
    @input="commit"
    @keydown="onKeydown"
    @paste="onPaste"
  ></div>

  <!-- 007: .wr-foot —— 自动保存状态 · 字数 · 复制下载 -->
  <div
    class="flex flex-none flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line px-4 py-[10px] text-[13px] text-ink-4"
  >
    <!-- 007: .wr-state -->
    <span class="min-w-0 truncate border-r border-line pr-4 text-[13px]" :class="stateClass">
      {{ store.stateText }}
    </span>
    <span>{{ statsText }}</span>

    <!-- 007: .wr-foot__right + .wr-link -->
    <span class="ml-auto inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        class="text-[13px] text-ink-3 underline decoration-line-2 underline-offset-[3px] transition-[color,text-decoration-color] duration-160 hover:text-ink hover:decoration-ink-3"
        @click="onCopyHtml"
      >
        复制 HTML
      </button>
      <button
        type="button"
        class="text-[13px] text-ink-3 underline decoration-line-2 underline-offset-[3px] transition-[color,text-decoration-color] duration-160 hover:text-ink hover:decoration-ink-3"
        @click="onCopyMd"
      >
        复制 Markdown
      </button>
      <button
        type="button"
        class="text-[13px] text-ink-3 underline decoration-line-2 underline-offset-[3px] transition-[color,text-decoration-color] duration-160 hover:text-ink hover:decoration-ink-3"
        @click="onDownload"
      >
        下载 .md
      </button>
    </span>
  </div>
</template>
