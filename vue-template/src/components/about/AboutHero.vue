<script setup lang="ts">
/**
 * 关于页头部（007: about.html 的 .abouthero + .aboutstats）
 *   - .abouthero：头像 + 名字 + 角色一行；about.html 上带内联覆盖
 *     （padding:0 0 22px; border-bottom:1px line-2; margin-bottom:24px）
 *   - .avatar：66px 见方、圆角 20px、25px 字；≤900 收成 54px / 圆角 16px / 20px 字
 *   - .aboutstats：四项统计，数字 19px 粗体叠在 13.5px 灰标签上；
 *     about.html 上内联覆盖了上边框和左右内边距（border:0; padding:0 0 24px）
 *   - ≤900：hero 转成纵向、gap 14，统计之间 gap 30 → 22
 * 假数据：等接上用户信息接口后换成接口数据
 */
const profile = {
  avatarText: '林',
  name: '林间',
  role: '独立开发 · 排版与前端 · 现居杭州',
}

const stats = [
  { value: '128', label: '文章' },
  { value: '3.2k', label: '关注者' },
  { value: '1.8k', label: '订阅' },
  { value: '24', label: '说说' },
]
</script>

<template>
  <div>
    <!-- 007: .abouthero（内联覆盖后的样子：无上内边距、底部一条 line-2 线、下留 24px） -->
    <div
      class="mb-6 flex items-start gap-5 border-b border-line-2 pb-[22px] max-[900px]:flex-col max-[900px]:gap-3.5"
    >
      <!-- 007: .avatar（66px / 圆角 20px / 25px 字） -->
      <span
        class="avatar-grad grid size-[66px] flex-none place-items-center rounded-[20px] text-[25px] font-semibold max-[900px]:size-[54px] max-[900px]:rounded-[16px] max-[900px]:text-[20px]"
      >
        {{ profile.avatarText }}
      </span>

      <div class="min-w-0 flex-1">
        <!-- 007: .abouthero h1 -->
        <h1 class="font-serif text-[24px] font-bold tracking-[-0.018em]">{{ profile.name }}</h1>
        <!-- 007: .abouthero .role -->
        <div class="mt-1 text-[14.5px] text-ink-3">{{ profile.role }}</div>
      </div>
    </div>

    <!-- 007: .aboutstats（内联覆盖：去掉上边框、左右不留白、底部 24px） -->
    <div class="flex gap-[30px] pb-6 max-[900px]:gap-[22px]">
      <div v-for="item in stats" :key="item.label">
        <!-- 007: .aboutstats b -->
        <b class="block text-[19px] font-bold tracking-[-0.02em]">{{ item.value }}</b>
        <!-- 007: .aboutstats span -->
        <span class="text-[13.5px] text-ink-3">{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>
