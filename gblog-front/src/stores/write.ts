import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { gblogMarkdown } from '@/utils/markdown'

/* ==========================================================================
 * 写作台共享状态（007 参考：ui-design/007/write.js）
 *   - 当前草稿（标题 / 正文 Markdown / 分类 / 标签 / 摘要 / 封面 / 仅自己可见）
 *   - 草稿箱：localStorage gblog-drafts（自动保存，key 与设计稿一致）
 *   - 已发布：localStorage gblog-published（发布弹窗完成后写入，key 与设计稿一致）
 *   - 登录态在 stores/auth.ts（gblog-user），这里不碰
 * 只为 /write 的这几个组件服务：WriteView / WriteGate / WriteToolbar / WriteEditor /
 * PublishPanel / DraftList / PublishModal
 * ========================================================================== */

export const DRAFTS_KEY = 'gblog-drafts'
export const POSTS_KEY = 'gblog-published'
/** 007: write.html 的 #wrCat 五个选项 */
export const WRITE_CATEGORIES = ['设计系统', '前端工程', '阅读体验', '随笔', '工具'] as const
/** 007: write.html 的 .wr-covers 六种配色（cv-a..cv-f，样式在 main.css 的 .cover-a..cover-f） */
export const COVER_NAMES = ['cv-a', 'cv-b', 'cv-c', 'cv-d', 'cv-e', 'cv-f'] as const
export const MAX_TAGS = 5
export const DEFAULT_CAT = '设计系统'

export type CoverName = (typeof COVER_NAMES)[number]

/** 工具条 / 快捷键能触发的所有命令（007: write.js 的 runTool(action)） */
export type ToolAction =
  | 'p'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'bold'
  | 'italic'
  | 'del'
  | 'quote'
  | 'code'
  | 'codeblock'
  | 'ul'
  | 'ol'
  | 'task'
  | 'link'
  | 'image'
  | 'table'
  | 'hr'

/** 底部状态条的三种语气（007: .wr-state / .is-dirty / .is-error） */
export type StateTone = 'idle' | 'dirty' | 'error'

export interface WriteDraft {
  id: string
  title: string
  /** 正文 Markdown（编辑器里是富文本 DOM，靠 editorToMarkdown 转回来） */
  content: string
  summary: string
  cat: string
  tags: string[]
  cover: CoverName
  priv: boolean
  updatedAt: number
}

export interface PublishedPost {
  id: string
  title: string
  summary: string
  cat: string
  tags: string[]
  cover: CoverName
  priv: boolean
  content: string
  html: string
  words: number
  publishedAt: number
}

/* ---------------------------- 纯函数小工具 ---------------------------- */

export function hhmm(ts: number): string {
  const d = new Date(ts || Date.now())
  const p = (n: number) => (n < 10 ? '0' : '') + n
  return p(d.getHours()) + ':' + p(d.getMinutes())
}

export function escapeHtml(value: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
  return String(value ?? '').replace(/[&<>"]/g, (c) => map[c] ?? c)
}

function uid(): string {
  return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function readKey<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    /* 脏数据 / 隐私模式：当没有 */
    return fallback
  }
}

function writeKey(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 配额满了 / 隐私模式：只留在内存里 */
  }
}

function sanitizeCover(raw: unknown): CoverName {
  return typeof raw === 'string' && (COVER_NAMES as readonly string[]).includes(raw)
    ? (raw as CoverName)
    : 'cv-a'
}

/** 读出来的草稿可能来自 007 站点（同一把 key），逐字段兜底 */
function normalizeDraft(value: unknown): WriteDraft | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  const id = typeof raw.id === 'string' && raw.id ? raw.id : ''
  if (!id) return null
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === 'string').slice(0, MAX_TAGS)
    : []
  return {
    id,
    title: typeof raw.title === 'string' ? raw.title : '',
    content: typeof raw.content === 'string' ? raw.content : '',
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    cat: typeof raw.cat === 'string' && raw.cat ? raw.cat : DEFAULT_CAT,
    tags,
    cover: sanitizeCover(raw.cover),
    priv: raw.priv === true,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  }
}

function readDrafts(): WriteDraft[] {
  const list = readKey<unknown>(DRAFTS_KEY, [])
  if (!Array.isArray(list)) return []
  return list.map(normalizeDraft).filter((d): d is WriteDraft => d !== null)
}

function readPosts(): PublishedPost[] {
  const list = readKey<unknown>(POSTS_KEY, [])
  if (!Array.isArray(list)) return []
  return list.filter((p): p is PublishedPost => !!p && typeof p === 'object')
}

function cloneDraft(d: WriteDraft): WriteDraft {
  return { ...d, tags: [...d.tags] }
}

function sortDrafts(list: WriteDraft[]): WriteDraft[] {
  return [...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
}

/** 007: newDraft() —— 一张空草稿 */
function emptyDraft(): WriteDraft {
  return {
    id: uid(),
    title: '',
    content: '',
    summary: '',
    cat: DEFAULT_CAT,
    tags: [],
    cover: 'cv-a',
    priv: false,
    updatedAt: 0,
  }
}

/* ---------------------------- 编辑器 DOM 小工具 ----------------------------
 * 从 write.js 移植：工具条（WriteToolbar）和编辑器（WriteEditor）都要用，
 * 放在这里共用，避免两个组件各写一份。
 * ------------------------------------------------------------------------ */

/** 光标所在的最外层块（编辑器的直接子节点）；007: blockOf */
export function blockOf(editor: HTMLElement, node: Node | null): HTMLElement | null {
  if (!node) return null
  let cur: Node | null = node
  while (cur && cur.parentNode && cur.parentNode !== editor) cur = cur.parentNode
  if (!cur || cur.parentNode !== editor) return null
  return cur instanceof HTMLElement ? cur : null
}

/** 把光标放到某个节点的开头（atStart）或结尾；007: caretTo */
export function caretTo(node: Node, atStart: boolean): void {
  const range = document.createRange()
  range.selectNodeContents(node)
  range.collapse(!!atStart)
  const sel = window.getSelection()
  if (!sel) return
  sel.removeAllRanges()
  sel.addRange(range)
}

/** 把光标所在的块换成另一种块（H2 / BLOCKQUOTE / PRE …），内容包括字一起搬过去；007: convertBlock */
export function convertBlock(block: HTMLElement | null, tag: string): HTMLElement | null {
  if (!block || block.tagName === tag) return block
  const next = document.createElement(tag)
  while (block.firstChild) next.appendChild(block.firstChild)
  block.parentNode?.replaceChild(next, block)
  caretTo(next, false)
  return next
}

/** 段落换成列表：内容搬进 li；007: convertToList */
export function convertToList(block: HTMLElement | null, ordered: boolean): HTMLElement | null {
  if (!block || /^(UL|OL)$/.test(block.tagName)) return block
  const list = document.createElement(ordered ? 'ol' : 'ul')
  const li = document.createElement('li')
  while (block.firstChild) li.appendChild(block.firstChild)
  list.appendChild(li)
  block.parentNode?.replaceChild(list, block)
  caretTo(li, false)
  return list
}

/** 光标之前、同一块里的文字；007: textBeforeCaret */
export function textBeforeCaret(block: HTMLElement): string {
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) return ''
  const r = sel.getRangeAt(0)
  const pre = document.createRange()
  pre.selectNodeContents(block)
  try {
    pre.setEnd(r.startContainer, r.startOffset)
  } catch {
    return ''
  }
  return pre.toString()
}

/** 删掉光标之前、同一块里的文字；007: clearBeforeCaret */
export function clearBeforeCaret(block: HTMLElement): void {
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) return
  const r = sel.getRangeAt(0)
  const del = document.createRange()
  del.selectNodeContents(block)
  try {
    del.setEnd(r.startContainer, r.startOffset)
  } catch {
    return
  }
  del.deleteContents()
}

/* ---------------------------- store ---------------------------- */

export const useWriteStore = defineStore('write', () => {
  /* ---- 当前草稿（空草稿兜底，boot() 时会换成 localStorage 里最近的一篇） ---- */
  const draft = ref<WriteDraft>(emptyDraft())
  /* ---- 草稿箱列表（按 updatedAt 倒序） ---- */
  const drafts = ref<WriteDraft[]>([])

  /* ---- 底部状态条：007 的 #wrState ---- */
  const stateText = ref('草稿 · 尚未保存')
  const stateTone = ref<StateTone>('idle')

  /* ---- 轻提示：007 的 #wrToast ---- */
  const toastMsg = ref('')
  const toastOn = ref(false)
  let toastTimer = 0

  /* ---- 发布弹窗 ---- */
  const publishOpen = ref(false)
  const lastPublished = ref<PublishedPost | null>(null)
  /** 标题没填时的红框提示（007: el.title.classList.add('is-bad')） */
  const titleBad = ref(false)

  let booted = false
  let saveTimer = 0

  function setState(text: string, tone: StateTone = 'idle'): void {
    stateText.value = text
    stateTone.value = tone
  }

  function toast(msg: string): void {
    toastMsg.value = msg
    toastOn.value = true
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => {
      toastOn.value = false
    }, 1800)
  }

  /* ===================== 草稿读写 ===================== */

  /** 摘要：没填就截正文开头（007: summaryText） */
  const summaryText = computed(() => {
    const typed = draft.value.summary.trim()
    if (typed) return typed
    const body = draft.value.content
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/[`*_~>|-]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (!body) return '还没有正文摘要。'
    return body.length > 62 ? body.slice(0, 62) + '…' : body
  })

  /** 登录后进写作台：把最近一篇草稿读出来（007: boot） */
  function boot(): void {
    if (booted) return
    booted = true
    drafts.value = sortDrafts(readDrafts())
    const first = drafts.value[0]
    if (first) {
      draft.value = cloneDraft(first)
      setState('草稿 · 已自动保存 ' + hhmm(first.updatedAt))
    } else {
      draft.value = emptyDraft()
      setState('草稿 · 尚未保存')
    }
  }

  /** 落盘：空了就把这条从草稿箱里摘掉（007: persist） */
  function persist(silent = false): void {
    window.clearTimeout(saveTimer)
    const now = Date.now()
    draft.value.updatedAt = now

    const rest = drafts.value.filter((d) => d.id !== draft.value.id)
    const empty = !draft.value.title.trim() && !draft.value.content.trim()
    if (!empty) rest.unshift(cloneDraft(draft.value))
    drafts.value = sortDrafts(rest)
    writeKey(DRAFTS_KEY, drafts.value)

    setState('草稿 · 已自动保存 ' + hhmm(now))
    if (!silent) toast('已保存')
  }

  /** 任何改动：状态条切「编辑中…」，700ms 后自动保存（007: markDirty） */
  function markDirty(): void {
    setState('草稿 · 编辑中…', 'dirty')
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => persist(true), 700)
  }

  /** 关页面 / 切后台之前补一次保存（007: beforeunload / visibilitychange） */
  function flush(): void {
    if (draft.value.title.trim() || draft.value.content.trim()) persist(true)
  }

  /** 编辑器（或工具条改完 DOM 之后）把 Markdown 写回来 */
  function setContent(md: string): void {
    draft.value.content = md
    markDirty()
  }

  /** 新建一篇草稿：当前有内容先存一下（007: el.newBtn / resetEditor） */
  function createDraft(message = '已新建一篇草稿'): void {
    if (draft.value.content.trim() || draft.value.title.trim()) persist(true)
    draft.value = emptyDraft()
    setState('草稿 · 尚未保存')
    toast(message)
  }

  /** 草稿箱里点开一条（007: renderDrafts 里的 open 按钮） */
  function openDraft(id: string): void {
    const target = drafts.value.find((d) => d.id === id)
    if (!target) return
    if (draft.value.id !== id) persist(true)
    draft.value = cloneDraft(target)
    setState('草稿 · 已自动保存 ' + hhmm(target.updatedAt))
    toast('已打开「' + (target.title || '未命名草稿') + '」')
  }

  /** 删一条草稿；删的是当前这篇就换一张空草稿（007: .wr-draft__del） */
  function removeDraft(id: string): void {
    drafts.value = drafts.value.filter((d) => d.id !== id)
    writeKey(DRAFTS_KEY, drafts.value)
    if (draft.value.id === id) {
      draft.value = emptyDraft()
      setState('草稿 · 尚未保存')
    }
    toast('草稿已删除')
  }

  /* ===================== 标签 / 封面 / 标题校验 ===================== */

  /** 回车添加标签：最多 5 个、不重复（007: addTag） */
  function addTag(raw: string): boolean {
    const tag = String(raw ?? '')
      .trim()
      .replace(/^#/, '')
    if (!tag) return false
    if (draft.value.tags.length >= MAX_TAGS) {
      toast('最多 ' + MAX_TAGS + ' 个标签')
      return false
    }
    if (draft.value.tags.includes(tag)) {
      toast('这个标签已经加过了')
      return false
    }
    draft.value.tags.push(tag)
    markDirty()
    return true
  }

  function removeTag(index: number): void {
    if (index < 0 || index >= draft.value.tags.length) return
    draft.value.tags.splice(index, 1)
    markDirty()
  }

  function setCover(cover: CoverName): void {
    draft.value.cover = cover
    markDirty()
  }

  function clearTitleBad(): void {
    titleBad.value = false
  }

  /* ===================== 发布 ===================== */

  /** 发布前的两道校验（007: validate）；过了就开弹窗 */
  function requestPublish(): boolean {
    if (!draft.value.title.trim()) {
      setState('给文章起个标题', 'error')
      titleBad.value = true
      toast('先在「发布设置」里给文章起个标题')
      return false
    }
    if (!draft.value.content.trim()) {
      setState('正文还是空的', 'error')
      toast('正文还是空的，写两句再发布')
      return false
    }
    publishOpen.value = true
    return true
  }

  function closePublish(): void {
    publishOpen.value = false
  }

  /** 发布弹窗走到头时调用：写进 gblog-published（007: finishPublish） */
  function publish(): PublishedPost {
    const content = draft.value.content
    const post: PublishedPost = {
      id: draft.value.id,
      title: draft.value.title.trim(),
      summary: summaryText.value,
      cat: draft.value.cat,
      tags: [...draft.value.tags],
      cover: draft.value.cover,
      priv: draft.value.priv,
      content,
      html: gblogMarkdown.render(content),
      words: gblogMarkdown.stats(content).words,
      publishedAt: Date.now(),
    }

    const list = readPosts().filter((p) => p.id !== post.id)
    list.unshift(post)
    writeKey(POSTS_KEY, list)

    lastPublished.value = post
    persist(true)
    setState('已发布 · ' + hhmm(post.publishedAt))
    toast('发布成功')
    return post
  }

  /* ===================== 组件之间的两根线 ===================== */
  /* 编辑器 DOM 与「改完 DOM 通知编辑器重新序列化」：WriteEditor 挂载时注册 */
  let editorEl: HTMLElement | null = null
  let editorCommit: (() => void) | null = null
  /* 工具条命令：WriteToolbar 挂载时注册，编辑器快捷键（Ctrl+B/I）走同一条路 */
  let toolRunner: ((action: ToolAction) => void) | null = null

  function bindEditor(el: HTMLElement | null, commit: (() => void) | null): void {
    editorEl = el
    editorCommit = commit
  }

  function getEditor(): HTMLElement | null {
    return editorEl
  }

  function commitEditor(): void {
    editorCommit?.()
  }

  function bindToolRunner(fn: ((action: ToolAction) => void) | null): void {
    toolRunner = fn
  }

  function runTool(action: ToolAction): void {
    toolRunner?.(action)
  }

  return {
    draft,
    drafts,
    stateText,
    stateTone,
    toastMsg,
    toastOn,
    publishOpen,
    lastPublished,
    titleBad,
    summaryText,
    boot,
    markDirty,
    persist,
    flush,
    setContent,
    createDraft,
    openDraft,
    removeDraft,
    addTag,
    removeTag,
    setCover,
    clearTitleBad,
    requestPublish,
    closePublish,
    publish,
    setState,
    toast,
    bindEditor,
    getEditor,
    commitEditor,
    bindToolRunner,
    runTool,
  }
})
