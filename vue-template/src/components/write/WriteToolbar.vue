<script setup lang="ts">
/**
 * 写作台工具条
 * 007 参考：write.html 的 .wr-tools#wrTools + write.css 的 .wr-tool / .wr-hsel / .wr-hmenu
 * 结构：段落样式下拉（正文 / H1–H6）+ 分隔条 + 粗体 / 斜体 / 删除线 + 引用 / 行内代码 / 代码块 +
 *       无序列表 / 有序列表 / 任务列表 + 链接 / 图片 / 表格 / 分割线
 * 交互照 write.js 的 runTool()：命令直接作用在编辑器 contenteditable 的选区上，
 * mousedown 时 preventDefault 保住选区；改完 DOM 通知编辑器重新序列化（store.commitEditor）
 * 命令本身注册进 store（bindToolRunner），编辑器里的 Ctrl+B / Ctrl+I 走同一条路
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  blockOf,
  convertBlock,
  convertToList,
  escapeHtml,
  useWriteStore,
  type ToolAction,
} from '@/stores/write'

const store = useWriteStore()

/** 图标零件：把 007 的 <symbol> 拆成 path / rect / circle，内联成 <svg>（项目没有雪碧图） */
interface IconPart {
  t: 'path' | 'rect' | 'circle'
  d?: string
  x?: string
  y?: string
  w?: string
  h?: string
  rx?: string
  cx?: string
  cy?: string
  r?: string
}

interface ToolItem {
  action: ToolAction
  title: string
  label: string
  /** 画完之后跟一条分隔线（007 的四组：样式 / 行内 / 块 / 插入） */
  sepAfter?: boolean
  parts: IconPart[]
}

/** 007: #wrHeadingMenu 里的 7 项 */
const headingItems: { action: ToolAction; k: string; t: string }[] = [
  { action: 'p', k: '正文', t: '普通段落' },
  { action: 'h1', k: 'H1', t: '一级标题' },
  { action: 'h2', k: 'H2', t: '二级标题' },
  { action: 'h3', k: 'H3', t: '三级标题' },
  { action: 'h4', k: 'H4', t: '四级标题' },
  { action: 'h5', k: 'H5', t: '五级标题' },
  { action: 'h6', k: 'H6', t: '六级标题' },
]

const tools: ToolItem[] = [
  {
    action: 'bold',
    title: '粗体（Ctrl + B）',
    label: '粗体',
    parts: [
      { t: 'path', d: 'M7 5.2h5.4a3.4 3.4 0 0 1 0 6.8H7z' },
      { t: 'path', d: 'M7 12h6a3.4 3.4 0 0 1 0 6.8H7z' },
    ],
  },
  {
    action: 'italic',
    title: '斜体（Ctrl + I）',
    label: '斜体',
    parts: [
      { t: 'path', d: 'M10.2 5.4h6' },
      { t: 'path', d: 'M7.8 18.6h6' },
      { t: 'path', d: 'M14 5.4 10 18.6' },
    ],
  },
  {
    action: 'del',
    title: '删除线',
    label: '删除线',
    sepAfter: true,
    parts: [
      { t: 'path', d: 'M4.6 12h14.8' },
      {
        t: 'path',
        d: 'M15.6 8.8c-.5-1.7-3-2.4-4.7-1.7-1.6.7-1.9 2.4-.5 3.2 1.3.7 3.3.8 4.2 1.7',
      },
      { t: 'path', d: 'M15.4 14.4c.7 1.5-.2 2.9-1.7 3.5-1.9.7-4.2 0-5-1.7' },
    ],
  },
  {
    action: 'quote',
    title: '引用',
    label: '引用',
    parts: [
      { t: 'path', d: 'M4.6 6.4v11.2' },
      { t: 'path', d: 'M9.2 8.4h10.4' },
      { t: 'path', d: 'M9.2 12h7.4' },
      { t: 'path', d: 'M9.2 15.6h10.4' },
    ],
  },
  {
    action: 'code',
    title: '行内代码',
    label: '行内代码',
    parts: [
      { t: 'path', d: 'M9.4 8.2 5.4 12l4 3.8' },
      { t: 'path', d: 'M14.6 8.2 18.6 12l-4 3.8' },
    ],
  },
  {
    action: 'codeblock',
    title: '代码块',
    label: '代码块',
    sepAfter: true,
    parts: [
      { t: 'rect', x: '3.6', y: '4.6', w: '16.8', h: '14.8', rx: '2.6' },
      { t: 'path', d: 'M9.8 10.4 7.6 12.2l2.2 1.8' },
      { t: 'path', d: 'M14.2 10.4l2.2 1.8-2.2 1.8' },
    ],
  },
  {
    action: 'ul',
    title: '无序列表',
    label: '无序列表',
    parts: [
      { t: 'path', d: 'M4.6 7.6h.2' },
      { t: 'path', d: 'M4.6 12h.2' },
      { t: 'path', d: 'M4.6 16.4h.2' },
      { t: 'path', d: 'M9.2 7.6h10.2' },
      { t: 'path', d: 'M9.2 12h10.2' },
      { t: 'path', d: 'M9.2 16.4h10.2' },
    ],
  },
  {
    action: 'ol',
    title: '有序列表',
    label: '有序列表',
    parts: [
      { t: 'path', d: 'M3.4 6.2 4.8 5.6v4.4' },
      { t: 'path', d: 'M3.6 14.2c.4-.7 1.8-.8 2.2-.1.4.6 0 1.2-.6 1.8l-1.6 1.7h2.4' },
      { t: 'path', d: 'M9.4 7.6h10' },
      { t: 'path', d: 'M9.4 16.4h10' },
    ],
  },
  {
    action: 'task',
    title: '任务列表',
    label: '任务列表',
    sepAfter: true,
    parts: [
      { t: 'rect', x: '3.4', y: '4.8', w: '6.2', h: '6.2', rx: '1.5' },
      { t: 'path', d: 'M5.2 7.9l1.4 1.4 2.2-2.6' },
      { t: 'path', d: 'M12.8 7.9h7.6' },
      { t: 'path', d: 'M12.8 16.3h7.6' },
      { t: 'rect', x: '3.4', y: '13.2', w: '6.2', h: '6.2', rx: '1.5' },
    ],
  },
  {
    action: 'link',
    title: '链接',
    label: '链接',
    parts: [
      { t: 'path', d: 'M10.6 13.6a3.6 3.6 0 0 0 5 0l2.8-2.8a3.6 3.6 0 0 0-5-5l-1.2 1.2' },
      { t: 'path', d: 'M13.4 10.4a3.6 3.6 0 0 0-5 0l-2.8 2.8a3.6 3.6 0 0 0 5 5l1.2-1.2' },
    ],
  },
  {
    action: 'image',
    title: '图片',
    label: '图片',
    parts: [
      { t: 'rect', x: '3.6', y: '5', w: '16.8', h: '14', rx: '2.4' },
      { t: 'circle', cx: '9', cy: '10.2', r: '1.5' },
      { t: 'path', d: 'M4.8 16.8l4-3.8 3 2.6 2.6-2.2 4.6 4' },
    ],
  },
  {
    action: 'table',
    title: '表格',
    label: '表格',
    parts: [
      { t: 'rect', x: '3.6', y: '4.8', w: '16.8', h: '14.4', rx: '2.2' },
      { t: 'path', d: 'M3.6 9.6h16.8' },
      { t: 'path', d: 'M3.6 14.4h16.8' },
      { t: 'path', d: 'M9.6 4.8v14.4' },
    ],
  },
  {
    action: 'hr',
    title: '分割线',
    label: '分割线',
    parts: [
      { t: 'path', d: 'M4.2 12h4.2' },
      { t: 'path', d: 'M9.9 12h4.2' },
      { t: 'path', d: 'M15.6 12h4.2' },
    ],
  },
]

/* ---- 段落样式下拉 ---- */
const menuOpen = ref(false)
/** 光标所在块的标签名：P 或 H1..H6（007: currentHeading） */
const current = ref('P')
const headingLabel = computed(() => (current.value === 'P' ? '正文' : current.value))
const hselEl = ref<HTMLElement | null>(null)
const headingBtn = ref<HTMLButtonElement | null>(null)

function currentHeading(): string {
  const editor = store.getEditor()
  const sel = window.getSelection()
  const block = editor ? blockOf(editor, sel && sel.rangeCount ? sel.anchorNode : null) : null
  return block && /^H[1-6]$/.test(block.tagName) ? block.tagName : 'P'
}

function paintHeading(): void {
  current.value = currentHeading()
}

function toggleMenu(): void {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) paintHeading()
}

function closeMenu(): void {
  menuOpen.value = false
}

/* ---- 命令本体（007: runTool）---- */

function focusEditor(): void {
  store.getEditor()?.focus()
}

function insertHtml(html: string): void {
  focusEditor()
  document.execCommand('insertHTML', false, html)
}

function wrapSelection(tag: string, placeholder: string): void {
  focusEditor()
  const sel = window.getSelection()
  const text = sel && !sel.isCollapsed ? sel.toString() : placeholder
  insertHtml('<' + tag + '>' + escapeHtml(text) + '</' + tag + '>')
}

function runTool(action: ToolAction): void {
  const editor = store.getEditor()
  focusEditor()
  const sel = window.getSelection()
  const picked = sel && !sel.isCollapsed ? sel.toString() : ''
  const block = editor ? blockOf(editor, sel ? sel.anchorNode : null) : null
  const isList = !!block && /^(UL|OL)$/.test(block.tagName)

  switch (action) {
    /* 段落样式：正文 / H1–H6（菜单里选，列表里不换） */
    case 'p':
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      if (isList) break
      convertBlock(block, action.toUpperCase())
      break
    case 'bold':
      document.execCommand('bold')
      break
    case 'italic':
      document.execCommand('italic')
      break
    case 'del':
      document.execCommand('strikeThrough')
      break
    case 'quote':
      if (isList) break
      convertBlock(block, block && block.tagName === 'BLOCKQUOTE' ? 'P' : 'BLOCKQUOTE')
      break
    case 'code':
      wrapSelection('code', '行内代码')
      break
    case 'codeblock':
      if (isList) break
      convertBlock(block, block && block.tagName === 'PRE' ? 'P' : 'PRE')
      break
    case 'ul':
      convertToList(block, false)
      break
    case 'ol':
      convertToList(block, true)
      break
    case 'task':
      insertHtml(
        '<ul class="tasklist"><li><input type="checkbox" class="taskbox"> ' +
          escapeHtml(picked || '待办事项') +
          '</li></ul><p><br></p>',
      )
      break
    case 'link':
      insertHtml(
        '<a href="https://" target="_blank" rel="noopener">' +
          escapeHtml(picked || '链接文字') +
          '</a>',
      )
      break
    case 'image':
      insertHtml('<img src="图片地址" alt="' + escapeHtml(picked || '图注') + '">')
      break
    case 'table':
      insertHtml(
        '<table><thead><tr><th>列一</th><th>列二</th></tr></thead>' +
          '<tbody><tr><td>内容</td><td>内容</td></tr></tbody></table><p><br></p>',
      )
      break
    case 'hr':
      document.execCommand('insertHorizontalRule')
      break
    default:
      break
  }

  /* 007: markDirty() —— 重新序列化 + 刷字数；paintHeading() 让下拉标签跟上 */
  store.commitEditor()
  paintHeading()
}

function apply(action: ToolAction): void {
  closeMenu()
  runTool(action)
}

/* ---- 事件 ---- */

/** 别让工具条按钮抢走编辑区的选区（007: mousedown 时 preventDefault） */
function onToolsMousedown(event: MouseEvent): void {
  const target = event.target as Element | null
  if (target?.closest('button')) event.preventDefault()
}

function onDocClick(event: MouseEvent): void {
  if (!menuOpen.value) return
  const target = event.target as Node | null
  if (target && hselEl.value?.contains(target)) return
  closeMenu()
}

function onDocKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && menuOpen.value) {
    event.preventDefault()
    closeMenu()
    headingBtn.value?.focus()
  }
}

/** 光标在编辑区里移动时，下拉标签跟着变（007: selectionchange） */
function onSelectionChange(): void {
  const editor = store.getEditor()
  const sel = window.getSelection()
  if (!editor || !sel || !sel.rangeCount || !sel.anchorNode) return
  if (!editor.contains(sel.anchorNode)) return
  paintHeading()
}

onMounted(() => {
  store.bindToolRunner(runTool)
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onDocKeydown)
  document.addEventListener('selectionchange', onSelectionChange)
  paintHeading()
})

onBeforeUnmount(() => {
  store.bindToolRunner(null)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onDocKeydown)
  document.removeEventListener('selectionchange', onSelectionChange)
})
</script>

<template>
  <!-- 007: .wr-tools#wrTools -->
  <div
    class="flex flex-none flex-wrap items-center gap-px border-b border-line bg-surface-2 px-[9px] py-[7px]"
    role="toolbar"
    aria-label="Markdown 工具条"
    @mousedown="onToolsMousedown"
  >
    <!-- 007: .wr-hsel —— 段落样式下拉（正文 / H1–H6） -->
    <div ref="hselEl" class="relative inline-flex">
      <button
        ref="headingBtn"
        type="button"
        class="inline-flex h-[30px] w-auto items-center gap-[3px] rounded-ctl px-1.5 pl-2 transition-[background-color,color] duration-160 hover:bg-hover hover:text-ink active:scale-[0.94]"
        :class="menuOpen ? 'bg-hover text-ink' : 'text-ink-2'"
        aria-haspopup="menu"
        :aria-expanded="menuOpen"
        aria-controls="wrHeadingMenu"
        title="段落样式（H1–H6）"
        :aria-label="'段落样式：' + headingLabel"
        @click="toggleMenu"
      >
        <span class="text-[13px] leading-none font-semibold tracking-[0.01em]">{{
          headingLabel
        }}</span>
        <!-- 007: .wr-hbtn__c -->
        <svg
          class="i size-3 transition-transform duration-160"
          :class="menuOpen ? 'rotate-180 opacity-100' : 'opacity-65'"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M6.6 9.4 12 14.8l5.4-5.4" />
        </svg>
      </button>

      <!-- 007: ul.wr-hmenu#wrHeadingMenu -->
      <ul
        v-if="menuOpen"
        id="wrHeadingMenu"
        class="absolute top-[calc(100%_+_6px)] left-0 z-40 flex min-w-[156px] flex-col gap-0.5 rounded-inner border border-line-2 bg-surface p-1.5 shadow-pop"
        role="menu"
        aria-label="段落样式"
      >
        <li v-for="item in headingItems" :key="item.action">
          <button
            type="button"
            role="menuitemradio"
            :aria-checked="item.action.toUpperCase() === current"
            class="flex h-8 w-full items-center justify-between gap-4 rounded-ctl px-2 text-left text-[13.5px] transition-colors duration-160 hover:bg-hover hover:text-ink"
            :class="item.action.toUpperCase() === current ? 'bg-brand-soft text-ink' : 'text-ink-2'"
            @click="apply(item.action)"
          >
            <span class="text-[13px] font-semibold tracking-[0.01em]">{{ item.k }}</span>
            <span
              class="text-[12px]"
              :class="item.action.toUpperCase() === current ? 'text-ink-3' : 'text-ink-4'"
              >{{ item.t }}</span
            >
          </button>
        </li>
      </ul>
    </div>

    <!-- 007: .wr-tool--sep -->
    <span class="mx-[5px] h-[18px] w-px bg-line-2"></span>

    <!-- 007: .wr-tool[data-md=...] -->
    <template v-for="tool in tools" :key="tool.action">
      <button
        type="button"
        class="grid size-[30px] place-items-center rounded-ctl p-0 text-ink-2 transition-[background-color,color] duration-160 hover:bg-hover hover:text-ink active:scale-[0.94]"
        :title="tool.title"
        :aria-label="tool.label"
        @click="apply(tool.action)"
      >
        <svg class="i size-[17px]" viewBox="0 0 24 24" aria-hidden="true">
          <template v-for="(part, i) in tool.parts" :key="i">
            <path v-if="part.t === 'path'" :d="part.d" />
            <rect
              v-else-if="part.t === 'rect'"
              :x="part.x"
              :y="part.y"
              :width="part.w"
              :height="part.h"
              :rx="part.rx"
            />
            <circle v-else :cx="part.cx" :cy="part.cy" :r="part.r" />
          </template>
        </svg>
      </button>
      <span v-if="tool.sepAfter" class="mx-[5px] h-[18px] w-px bg-line-2"></span>
    </template>
  </div>
</template>
