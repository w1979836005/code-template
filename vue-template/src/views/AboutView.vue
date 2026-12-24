<script setup lang="ts">
/**
 * 关于页（007: about.html）
 * 骨架：main.wrap.layout--narrow（max-width 720、桌面 34 / 24 / 64，≤900 变 24 / 18 / 48）
 *       > AboutHero（.abouthero + .aboutstats）+ 静态正文
 * 正文排版：007 用的是 .prose（17px / 1.86 衬线，段与段 1.12em，h2 22px 且上留 2.1em，
 *       ul 无圆点但每项带 4px 墨灰小球，表格 15px、虚线/实线分隔，deflist 左 84px 标签列）。
 *       项目里 .prose 是另一个任务加的全局类，这里按要求只用 Tailwind 原子类逐条还原，
 *       顺序和间距写下面对应元素上（每个块自带上外边距，第一块不带上边距）。
 */
import AboutHero from '@/components/about/AboutHero.vue'

/* 正文里的链接（007: .prose a —— 墨黑字 + 1px 下划线，线下留 3px，颜色 ink-4，悬停变墨黑） */
const proseLink =
  'text-ink underline decoration-ink-4 decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-160 hover:decoration-ink'

/* 技术信息表（007: .prose table） */
const techRows = [
  { key: '样式', value: '手写 CSS，单一文件，零框架，零构建' },
  { key: '配色', value: '纯黑白灰，无彩色' },
  { key: '字体', value: '标题与正文用衬线，界面用无衬线；全部为系统字体，不加载 Web Font' },
  { key: '图片', value: '全部为 CSS 渐变，没有一张位图' },
  { key: '性能', value: '无毛玻璃、无模糊滤镜、零关键帧动画' },
]
</script>

<template>
  <div id="aboutView">
    <!-- 007: main.wrap.layout--narrow（720 限宽；桌面 34 / 24 / 64，≤900 变 24 / 18 / 48） -->
    <main
      class="mx-auto w-full max-w-[720px] px-6 pt-[34px] pb-16 max-[900px]:px-[18px] max-[900px]:pt-6 max-[900px]:pb-12"
    >
      <AboutHero />

      <!-- 007: .prose（正文：衬线 17px / 1.86，顶部 6px，≤900 收成 16.5px / 1.82） -->
      <div
        class="pt-1.5 font-serif text-[17px] leading-[1.86] text-ink max-[900px]:text-[16.5px] max-[900px]:leading-[1.82]"
      >
        <p>
          我做前端，也做设计。白天写组件，晚上写关于这些组件的字。这个站从 2024
          年底开始更新，到今天是第 128 篇。
        </p>

        <!-- 007: .prose > * + *（段间距 1.12em ≈ 19px） -->
        <p class="mt-[19px]">
          我相信好看的东西是省出来的，不是加出来的，所以这里的页面删过很多次。
        </p>

        <!-- 007: .prose h2（22px / 1.45、700、字距 -0.014em、上留 2.1em ≈ 46px） -->
        <h2
          class="mt-[46px] text-[22px] leading-[1.45] font-bold tracking-[-0.014em] text-ink max-[900px]:text-[20px]"
        >
          关于这个站
        </h2>
        <p class="mt-[19px]">
          这是一个纯静态的博客。没有数据库，没有后台，所有页面都是手写的 HTML。
        </p>
        <p class="mt-[19px]">
          好处是它永远不会挂。坏处是我想加一个评论区都得想很久——所以评论靠一个轻量的第三方服务，留言板则是纯演示。
        </p>

        <h2
          class="mt-[46px] text-[22px] leading-[1.45] font-bold tracking-[-0.014em] text-ink max-[900px]:text-[20px]"
        >
          写什么
        </h2>
        <!-- 007: .prose ul（无圆点，左内边距 1.35em；每项前面一个 4px 的 ink-4 小球） -->
        <ul class="mt-[19px] list-none pl-[1.35em]">
          <li
            class="relative before:absolute before:top-[0.78em] before:left-[-0.92em] before:size-1 before:rounded-full before:bg-ink-4 before:content-['']"
          >
            <strong class="font-semibold text-ink">设计系统</strong> ——
            变量、网格、组件状态，以及它们为什么总在改版时失控；
          </li>
          <li
            class="relative mt-[7px] before:absolute before:top-[0.78em] before:left-[-0.92em] before:size-1 before:rounded-full before:bg-ink-4 before:content-['']"
          >
            <strong class="font-semibold text-ink">前端工程</strong> ——
            CSS、构建、搜索、部署，写完能跑只是及格；
          </li>
          <li
            class="relative mt-[7px] before:absolute before:top-[0.78em] before:left-[-0.92em] before:size-1 before:rounded-full before:bg-ink-4 before:content-['']"
          >
            <strong class="font-semibold text-ink">阅读体验</strong> ——
            行长、行高、留白，一个内容站最该关心的事。
          </li>
        </ul>
        <p class="mt-[19px]">
          不写的东西也很明确：不写框架对比，不写「最值得学的五个语言」，不写没有亲自踩过的坑。
        </p>

        <h2
          class="mt-[46px] text-[22px] leading-[1.45] font-bold tracking-[-0.014em] text-ink max-[900px]:text-[20px]"
        >
          技术信息
        </h2>
        <!-- 007: .prose table（15px；表头 13.5px / 字距 0.05em / ink-3 + surface-2 底；首尾列圆角 6px） -->
        <table class="mt-[19px] w-full border-collapse text-[15px]">
          <thead>
            <tr>
              <th
                class="border-b border-line bg-surface-2 px-3 py-[9px] text-left text-[13.5px] font-semibold tracking-[0.05em] text-ink-3 first:rounded-l-[6px] last:rounded-r-[6px]"
              >
                项目
              </th>
              <th
                class="border-b border-line bg-surface-2 px-3 py-[9px] text-left text-[13.5px] font-semibold tracking-[0.05em] text-ink-3 first:rounded-l-[6px] last:rounded-r-[6px]"
              >
                说明
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in techRows" :key="row.key">
              <td
                class="border-b border-line px-3 py-[9px] text-left first:rounded-l-[6px] last:rounded-r-[6px]"
              >
                {{ row.key }}
              </td>
              <td
                class="border-b border-line px-3 py-[9px] text-left first:rounded-l-[6px] last:rounded-r-[6px]"
              >
                {{ row.value }}
              </td>
            </tr>
          </tbody>
        </table>

        <h2
          class="mt-[46px] text-[22px] leading-[1.45] font-bold tracking-[-0.014em] text-ink max-[900px]:text-[20px]"
        >
          联系
        </h2>
        <!-- 007: .deflist（左 84px 标签列，行间虚线；≤900 改成上下两行） -->
        <dl class="mt-[19px] flex flex-col">
          <div
            class="flex gap-4 border-b border-dashed border-line py-[11px] text-[15px] last:border-b-0 max-[900px]:flex-col max-[900px]:gap-1"
          >
            <dt class="w-[84px] flex-none text-ink-3">邮箱</dt>
            <dd class="m-0 text-ink">hi@linjian.example</dd>
          </div>
          <div
            class="flex gap-4 border-b border-dashed border-line py-[11px] text-[15px] last:border-b-0 max-[900px]:flex-col max-[900px]:gap-1"
          >
            <dt class="w-[84px] flex-none text-ink-3">RSS</dt>
            <dd class="m-0 text-ink">
              <a href="#" :class="proseLink">/feed.xml</a>
            </dd>
          </div>
          <div
            class="flex gap-4 border-b border-dashed border-line py-[11px] text-[15px] last:border-b-0 max-[900px]:flex-col max-[900px]:gap-1"
          >
            <dt class="w-[84px] flex-none text-ink-3">GitHub</dt>
            <dd class="m-0 text-ink">
              <a href="#" :class="proseLink">@linjian</a>
            </dd>
          </div>
          <div
            class="flex gap-4 border-b border-dashed border-line py-[11px] text-[15px] last:border-b-0 max-[900px]:flex-col max-[900px]:gap-1"
          >
            <dt class="w-[84px] flex-none text-ink-3">留言</dt>
            <dd class="m-0 text-ink">
              <RouterLink to="/guestbook" :class="proseLink">在这里留一句</RouterLink>
            </dd>
          </div>
        </dl>

        <h2
          class="mt-[46px] text-[22px] leading-[1.45] font-bold tracking-[-0.014em] text-ink max-[900px]:text-[20px]"
        >
          版权
        </h2>
        <p class="mt-[19px]">
          除特别注明外，本站文章采用署名—非商业性使用 4.0 国际许可协议。转载注明出处即可。
        </p>
      </div>
    </main>
  </div>
</template>
