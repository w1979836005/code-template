/**
 * Markdown 编译机的类型外壳
 * 编译器本体（md-core.ts）是从 ui-design/007/md-core.js 原样移植过来的纯函数，
 * 这里只补上 TS 类型，供文章详情（PostContent / PostToc）和写作台复用
 *
 * 用法：
 *   import { gblogMarkdown } from '@/utils/markdown'
 *   const html = gblogMarkdown.render(md)
 *   const toc = gblogMarkdown.toc(md)
 */
import mdCore from './md-core'

export interface MarkdownStats {
  /** 去掉空白后的字符数 */
  chars: number
  /** 中日韩字符 + 西文单词数 */
  words: number
  lines: number
  /** 阅读时长（分钟，按 400 字 / 分钟取整） */
  minutes: number
  headings: number
  codeBlocks: number
  images: number
  links: number
}

export interface MarkdownTocItem {
  level: number
  text: string
  /** 标题锚点 id（与 render 输出的 id 一致） */
  id: string
}

export interface GblogMarkdown {
  version: string
  /** Markdown → HTML（输出结构对齐 007 的 .prose / .codeblock） */
  render(md: string, opts?: { ids?: boolean }): string
  /** 单行行内语法 */
  inline(text: string): string
  /** 代码高亮（CSS / JS / HTML / Bash） */
  highlight(code: string, lang: string): string
  stats(md: string): MarkdownStats
  toc(md: string, opts?: { max?: number }): MarkdownTocItem[]
  normalize(md: string): string
  escape(s: string): string
  slugify(s: string): string
}

export const gblogMarkdown = mdCore as unknown as GblogMarkdown

export default gblogMarkdown
