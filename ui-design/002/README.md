# 002 · gblog 界面设计

一套「日系插画 + 蓝色系统」的博客界面，前台与后台共用同一套设计变量。

## 目录

```
002/
├── front/          前台（原有页面，整体移入，链接与资源路径保持不变）
│   ├── index.html      首页：全屏打字机 + 文章流 + 侧边栏
│   ├── post.html       文章详情
│   ├── archive.html    归档
│   ├── category.html   分类
│   ├── tag.html        标签
│   ├── links.html      友链
│   ├── guestbook.html  留言板
│   ├── style.css       前台样式（含全部设计变量）
│   └── script.js / overlay.js / *.js
└── admin/          管理端（本次新增）
    ├── login.html      登录（左品牌 + 右表单）
    ├── index.html      仪表盘：4 张数字卡 / 阅读趋势 / 内容分布 / 待审评论 / 最近动态
    ├── posts.html      文章管理：状态筛选 + 搜索 + 批量操作 + 分页
    ├── post-edit.html  写文章：Markdown 编辑器 + 实时预览 + 发布侧栏
    ├── comments.html   评论与留言审核 + 详情抽屉
    ├── taxonomy.html   分类与标签
    ├── media.html      媒体库：上传区 + 多选网格
    ├── links.html      友链管理与申请审核
    ├── users.html      用户与权限
    ├── settings.html   站点设置（基本 / 外观 / 评论 / 邮件 / 备份 / 危险区）
    ├── style.css       后台样式（复用前台 token，沿用纸片 + 磨砂 + 大圆角）
    └── admin.js        后台交互
```

## 设计规范（前后台一致）

| token | 值 | 用途 |
| --- | --- | --- |
| `--brand` / `--brand-deep` | `#00aeec` / `#00a1d6` | 主色、按钮、当前导航 |
| `--accent-2` / `--accent-2-deep` | `#2fd3a4` / `#12b98c` | 成功、已发布、增长 |
| `--ink` / `--muted` / `--faint` | `#18191c` / `#5f666e` / `#8f97a1` | 三级文字 |
| `--paper` | `rgba(255,255,255,.9)` | 纸片卡片底色 |
| `--radius` / `--radius-sm` | `14px` / `10px` | 卡片 / 控件圆角 |
| `--font-cute` | 圆体优先的中文字体栈 | 全站字体 |
| `--shadow` | `0 18px 44px -28px rgba(12,46,74,.65)` | 悬浮纸片投影 |

- 背景是纯 CSS 复刻的黄昏水乡（天空渐变 / 光晕 / 远山 / 水面波光），没有外部图片。
- 夜间模式：`body.night` 会替换同一批变量，前后台共用 `localStorage["persimmon-night"]`。
- 后台结构：左侧磨砂边栏（可折叠 / 窄屏转抽屉）+ 顶部工具条 + 内容区卡片。

## 交互（admin.js）

主题切换、侧栏折叠、下拉菜单、分段标签页、chip 筛选、表格全选与批量条、关键字过滤、
右侧抽屉、Toast 提示、二次确认、数字滚动、媒体多选、Markdown 实时预览（含字数 / 阅读时长 / 自动保存提示）、
`Ctrl / ⌘ + S` 保存草稿。

## 打开方式

直接双击 `front/index.html` 或 `admin/index.html` 即可，无需构建、无第三方依赖。
