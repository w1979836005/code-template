<script setup lang="ts">
/**
 * 友链页（007: links.html）
 * 结构：main.wrap.layout--wide > PageTop（.pagetop .meta）+ .linkgrid（友链网格）+ ApplyGuide（申请友链）
 * 说明：.layout--wide 桌面内边距是 30 / 0 / 64（左右不留白，靠 .wrap 的 1240 限宽兜住），≤900 变成 20 / 16 / 48
 * 假数据：照 links.html 的 9 个站点，等接上友链接口后换成接口数据
 */
import PageTop from '@/components/common/PageTop.vue'
import LinkCard from '@/components/links/LinkCard.vue'
import ApplyGuide from '@/components/links/ApplyGuide.vue'

interface LinkItemData {
  id: number
  name: string
  url: string
  description: string
  /** 1 = 可访问；0 = 暂时打不开（整卡置灰） */
  isOnline?: number
}

const pageTop = [{ text: '9 个站点' }, { text: '按加入时间排序' }]

const links: LinkItemData[] = [
  {
    id: 1,
    name: '周一舟',
    url: 'https://yizhou.example',
    description: '做后台系统的，写的东西比看起来狠。',
    isOnline: 1,
  },
  {
    id: 2,
    name: '沈迟',
    url: 'https://shenchi.example',
    description: '中文排版与字体，考据派。',
    isOnline: 1,
  },
  {
    id: 3,
    name: '阿澈',
    url: 'https://ache.example',
    description: '写作工作流和编辑器折腾记录。',
    isOnline: 1,
  },
  {
    id: 4,
    name: '南山',
    url: 'https://nanshan.example',
    description: '一个很慢但很好看的摄影博客。',
    isOnline: 1,
  },
  {
    id: 5,
    name: '林墨',
    url: 'https://linmo.example',
    description: '前端性能，专治各种首屏。',
    isOnline: 1,
  },
  {
    id: 6,
    name: '苏野',
    url: 'https://suye.example',
    description: '设计随笔，偶尔翻译。',
    isOnline: 1,
  },
  {
    id: 7,
    name: '野径',
    url: 'https://yejing.example',
    description: '独立开发者的产品日志。',
    isOnline: 1,
  },
  {
    id: 8,
    name: '陈拾',
    url: 'https://chenshi.example',
    description: '无障碍与键盘操作，认真的人。',
    isOnline: 1,
  },
  {
    id: 9,
    name: '旧站',
    url: 'https://old.example',
    description: '二〇二四年的旧版本，留个纪念。',
    isOnline: 1,
  },
]
</script>

<template>
  <div id="linksView">
    <!-- 007: main.wrap.layout--wide -->
    <main
      class="mx-auto w-full max-w-[1240px] pt-[30px] pb-16 max-[900px]:px-4 max-[900px]:pt-5 max-[900px]:pb-12"
    >
      <PageTop :items="pageTop" />

      <!-- 007: .linkgrid（auto-fill minmax(238px, 1fr)，间距 12px；窄屏自动收成少列，不需要响应式覆盖） -->
      <div class="grid grid-cols-[repeat(auto-fill,minmax(238px,1fr))] gap-3">
        <LinkCard v-for="item in links" :key="item.id" :link="item" />
      </div>

      <ApplyGuide />
    </main>
  </div>
</template>
