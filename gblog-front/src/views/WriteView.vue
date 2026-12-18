<script setup lang="ts">
/**
 * 写作台页（007 参考：write.html + write.css）
 * 骨架：main.wr > WriteGate（未登录）/ section.wr-desk > .wr-body > .wr-grid >
 *       左列 .card.wr-main（工具条 + 编辑区 + 底部状态条）＋ aside.wr-side（发布设置 + 草稿箱 + 返回首页）
 *       + 发布弹窗 + 轻提示
 * 整页锁一屏（007: body.page-write）：页面本身不滚，只有编辑区和侧栏各自内部滚动；
 * 没有站点页头 / 页脚，也没有顶栏 —— 上来就是编辑区
 * 假数据：草稿 / 已发布都读 localStorage（gblog-drafts / gblog-published），等接上接口后换成接口数据
 */
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useWriteStore } from '@/stores/write'
import WriteGate from '@/components/write/WriteGate.vue'
import WriteToolbar from '@/components/write/WriteToolbar.vue'
import WriteEditor from '@/components/write/WriteEditor.vue'
import PublishPanel from '@/components/write/PublishPanel.vue'
import DraftList from '@/components/write/DraftList.vue'
import PublishModal from '@/components/write/PublishModal.vue'

const auth = useAuthStore()
const store = useWriteStore()

/* 登录后进写作台：把最近一篇草稿读出来（007: applyAuth → boot） */
watch(
  () => auth.isLoggedIn,
  (on) => {
    if (on) store.boot()
  },
  { immediate: true },
)

/* 关页面 / 切后台之前，把还没落盘的改动补上（007: beforeunload / visibilitychange） */
function onBeforeUnload(): void {
  store.flush()
}

function onVisibilityChange(): void {
  if (document.visibilityState === 'hidden') store.flush()
}

onMounted(() => {
  /* 007: body.page-write { height: 100dvh; overflow: hidden } —— 整页锁一屏 */
  document.body.style.overflow = 'hidden'
  window.addEventListener('beforeunload', onBeforeUnload)
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('beforeunload', onBeforeUnload)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <div id="writeView" class="h-dvh overflow-hidden">
    <!-- 007: main.wr（页面本身不滚，高度 100%） -->
    <main class="h-full">
      <!-- 未登录：登录门（007: section.wr-gate-wrap#wrGate） -->
      <WriteGate />

      <!-- 007: section.wr-desk#wrDesk（登录后才显示；没有顶栏，上来就是编辑区） -->
      <section v-if="auth.isLoggedIn" class="h-full">
        <!-- 007: .wr-body -->
        <div class="flex h-full min-h-0 px-6 py-5 max-[900px]:px-3 max-[900px]:py-3">
          <!-- 007: .wr-grid -->
          <div
            class="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_300px] grid-rows-[minmax(0,1fr)] items-stretch gap-4 max-[1080px]:grid-cols-1 max-[1080px]:grid-rows-[minmax(0,1fr)_auto]"
          >
            <!-- 007: .card.wr-main（工具条 + 编辑区 + 底部状态条） -->
            <div
              class="flex h-full min-h-0 flex-col overflow-hidden rounded-card border border-line bg-surface"
            >
              <WriteToolbar />
              <WriteEditor />
            </div>

            <!-- 007: aside.wr-side（侧栏自己内部滚动） -->
            <aside
              class="flex h-full max-h-full min-h-0 flex-col gap-3.5 overflow-y-auto overscroll-contain [&>*]:shrink-0 [scrollbar-color:var(--color-line-2)_transparent] [scrollbar-width:thin] max-[1080px]:max-h-[40vh] max-[1080px]:pr-0.5 max-[900px]:max-h-[34vh]"
            >
              <PublishPanel />
              <DraftList
                @open="store.openDraft"
                @remove="store.removeDraft"
                @create="store.createDraft()"
              />

              <!-- 007: .wr-back -->
              <RouterLink
                to="/"
                class="inline-flex items-center gap-1.5 self-start text-[13.5px] text-ink-3 transition-colors duration-160 hover:text-ink"
              >
                <svg class="i size-[15px] rotate-180" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4.5 12h14" />
                  <path d="M13 6.5l5.5 5.5L13 17.5" />
                </svg>
                返回首页
              </RouterLink>
            </aside>
          </div>
        </div>
      </section>
    </main>

    <!-- 007: div.amodal#wrModal（发布三步弹窗） -->
    <PublishModal v-if="auth.isLoggedIn" />

    <!-- 007: .wr-toast#wrToast（轻提示，固定在底部中间） -->
    <div
      class="pointer-events-none fixed bottom-8 left-1/2 z-[220] -translate-x-1/2 rounded-tag bg-ink px-4 py-[9px] text-[13.5px] text-on-solid shadow-pop transition-[opacity,transform] duration-200 ease-soft"
      :class="store.toastOn ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'"
      role="status"
      aria-live="polite"
    >
      {{ store.toastMsg }}
    </div>
  </div>
</template>
