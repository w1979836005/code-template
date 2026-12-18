<script setup lang="ts">
/**
 * 全部标签页（007: tags.html）
 * 骨架：main.wrap.layout--wide > .cloud（标签云在上面）+ .pagetop（meta 状态条在页尾）
 * 说明：tags.html 里这条 .pagetop 带内联覆盖（border:0; margin:44px 0 0; padding-bottom:0），
 *      既没有下边框也没有底部内边距，所以不走 PageTop，直接在下面写一行 meta
 * 说明：tags.html 的 <div class="taghero"></div> 是空占位，这里不还原
 * 假数据：等接上标签接口后换成接口数据
 */
import TagCloud from '@/components/tags/TagCloud.vue'

interface CloudTag {
  id: number
  name: string
  postCount: number
  weight: 1 | 2 | 3 | 4
}

const tags: CloudTag[] = [
  { id: 1, name: 'CSS', postCount: 38, weight: 4 },
  { id: 2, name: '排版', postCount: 26, weight: 4 },
  { id: 3, name: '设计系统', postCount: 24, weight: 3 },
  { id: 4, name: '动效', postCount: 19, weight: 3 },
  { id: 5, name: '写作', postCount: 17, weight: 3 },
  { id: 6, name: '性能', postCount: 16, weight: 2 },
  { id: 7, name: '代码', postCount: 15, weight: 2 },
  { id: 8, name: '无障碍', postCount: 14, weight: 2 },
  { id: 9, name: '组件', postCount: 13, weight: 2 },
  { id: 10, name: '可读性', postCount: 12, weight: 2 },
  { id: 11, name: '工作流', postCount: 11, weight: 2 },
  { id: 12, name: '响应式', postCount: 10, weight: 1 },
  { id: 13, name: '颜色', postCount: 9, weight: 1 },
  { id: 14, name: '变量', postCount: 9, weight: 1 },
  { id: 15, name: '字体', postCount: 8, weight: 1 },
  { id: 16, name: '静态站', postCount: 8, weight: 1 },
  { id: 17, name: '网格', postCount: 7, weight: 1 },
  { id: 18, name: '编辑器', postCount: 6, weight: 1 },
  { id: 19, name: '暗色模式', postCount: 6, weight: 1 },
  { id: 20, name: '归档', postCount: 4, weight: 1 },
]

/* 站点文章总数（007 里是写死的 128 篇） */
const totalPosts = 128
</script>

<template>
  <div id="tagsView">
    <!-- 007: main.wrap.layout--wide（桌面 30 / 0 / 64，≤900 变 20 / 16 / 48） -->
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <TagCloud :tags="tags" />

      <!-- 007: .pagetop（tags.html 的内联覆盖：无边框、mt 44px、无下内边距） -->
      <div class="mt-11 flex flex-wrap items-center gap-2 text-[14px] text-ink-4">
        <span>{{ tags.length }} 个标签</span>
        <span aria-hidden="true">·</span>
        <span>{{ totalPosts }} 篇</span>
        <span aria-hidden="true">·</span>
        <RouterLink to="/categories" class="transition-colors duration-160 hover:text-ink">
          按分类浏览
        </RouterLink>
      </div>
    </main>
  </div>
</template>
