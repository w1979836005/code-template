/**
 * 评论 / 留言数据结构
 * 007 参考：post.html、moment.html、guestbook.html 里的 .cmt（.cmt__top + .cmt__text + .cmt__acts）
 * 复用在：文章详情评论（CommentSection）、说说详情评论（CommentSection boxed）、留言板（GuestbookList）
 */
export interface CommentItemData {
  id: number
  nickname: string
  /** 头像首字（007 头像是首字 + 渐变） */
  avatarText: string
  /** 可选：007 里不同评论用不同渐变（a/b/c…），不传就用默认 .avatar-grad */
  avatarTone?: string
  /** 已格式化的时间文本，如「3 月 12 日 21:40」 */
  createdAt: string
  content: string
  replyToNickname?: string
  likes?: number
  liked?: boolean
  /** 楼中楼回复（007: .cmt.cmt--reply） */
  replies?: CommentItemData[]
}
