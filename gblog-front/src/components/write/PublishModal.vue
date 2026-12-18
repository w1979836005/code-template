<script setup lang="ts">
/**
 * 写作台发布弹窗
 * 007 参考：write.html 的 div.amodal#wrModal > .amodal__panel.wr-modal + write.js 的 openModal / startPublish / finishPublish
 * 三步：确认（封面 / 标题 / 摘要 / 元信息）→ 发布中（进度条 + 逐步文案）→ 完成（查看文章 / 再写一篇）
 * 视觉沿用全局登录弹窗的语言：遮罩 bg-scrim、面板 rounded-[18px] + shadow-pop；点遮罩与 Esc 都能关（发布中不能关）
 * 假数据：发布结果写进 localStorage gblog-published，等接上发布接口后换成接口调用
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useWriteStore, type PublishedPost } from '@/stores/write'

const store = useWriteStore()

type Step = 'confirm' | 'busy' | 'done'

const step = ref<Step>('confirm')
/** 进度条宽度（0–100） */
const progress = ref(0)
const stepText = ref('正在渲染正文…')
const doneText = ref('文章已收录进归档。要不要去看看它的样子？')
const published = ref<PublishedPost | null>(null)

const goBtn = ref<HTMLButtonElement | null>(null)

/** 007: startPublish 的四步文案与进度 */
const PUB_STEPS: [string, number][] = [
  ['正在渲染正文…', 22],
  ['正在处理封面与摘要…', 56],
  ['正在写入归档…', 86],
  ['发布完成', 100],
]

let timers: number[] = []

function clearTimers(): void {
  timers.forEach((id) => window.clearTimeout(id))
  timers = []
}

function later(fn: () => void, ms: number): void {
  timers.push(window.setTimeout(fn, ms))
}

/** 007 用 cv-a..cv-f，main.css 的六个配色类叫 cover-a..cover-f */
function coverClass(name: string): string {
  return 'cover-' + name.slice(3)
}

const pubTitle = () => store.draft.title.trim() || '未命名文章'

function close(): void {
  if (step.value === 'busy') return
  clearTimers()
  store.closePublish()
}

function again(): void {
  close()
  store.createDraft('开始写新的一篇')
}

function finish(): void {
  const post = store.publish()
  published.value = post
  doneText.value = '「' + post.title + '」共 ' + post.words + ' 字，已收录进「' + post.cat + '」。'
  progress.value = 100
  step.value = 'done'
}

function startPublish(): void {
  if (step.value === 'busy') return
  clearTimers()
  step.value = 'busy'
  progress.value = 0

  let i = 0
  const next = (): void => {
    const item = PUB_STEPS[i]
    if (!item) {
      later(finish, 320)
      return
    }
    stepText.value = item[0]
    progress.value = item[1]
    i += 1
    later(next, 400)
  }
  next()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && store.publishOpen && step.value !== 'busy') {
    event.preventDefault()
    close()
  }
}

/* 每次打开都回到第一步（007: openModal 里 show/hide 三个面板） */
watch(
  () => store.publishOpen,
  (open) => {
    if (!open) {
      clearTimers()
      return
    }
    clearTimers()
    step.value = 'confirm'
    progress.value = 0
    stepText.value = '正在渲染正文…'
    doneText.value = '文章已收录进归档。要不要去看看它的样子？'
    published.value = null
    nextTick(() => goBtn.value?.focus())
  },
)

onMounted(() => window.addEventListener('keydown', onKeydown))

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  clearTimers()
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-180 ease-soft"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-180 ease-soft"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <!-- 007: div.amodal#wrModal（遮罩点一下关闭） -->
      <div
        v-if="store.publishOpen"
        class="fixed inset-0 z-[210] flex items-center justify-center bg-scrim px-4 py-6"
        @mousedown.self="close"
      >
        <!-- 007: .amodal__panel.wr-modal -->
        <div
          class="relative w-[min(470px,100%)] rounded-[18px] border border-line-2 bg-surface px-[26px] pt-6 pb-[22px] shadow-pop"
          role="dialog"
          aria-modal="true"
          aria-label="发布文章"
        >
          <!-- 007: .amodal__close -->
          <button
            type="button"
            class="absolute top-3 right-3 grid size-[30px] place-items-center rounded-full text-ink-4 transition-colors duration-160 hover:bg-hover hover:text-ink"
            aria-label="关闭"
            @click="close"
          >
            <svg
              class="size-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          </button>

          <!-- 007: #wrPubConfirm —— 确认 -->
          <div v-if="step === 'confirm'">
            <h3 class="text-[19px] font-bold tracking-[-0.012em]">确认发布</h3>
            <p class="mt-2 text-[13.5px] leading-[1.7] text-ink-3">
              发布后会出现在「全部文章」与归档里，之后的修改可以再重新发布。
            </p>

            <!-- 007: .wr-pubcard -->
            <div class="mt-4 flex gap-3 rounded-inner border border-line bg-surface-2 p-3">
              <!-- 007: .wr-pubcard__cover -->
              <div
                class="cover-art h-[66px] w-[92px] flex-none rounded-ctl"
                :class="coverClass(store.draft.cover)"
              ></div>
              <div class="min-w-0">
                <b class="line-clamp-2 text-[15px] leading-[1.5] font-semibold">
                  {{ pubTitle() }}
                </b>
                <p class="mt-1 text-[13px] leading-[1.6] text-ink-3">{{ store.summaryText }}</p>

                <!-- 007: .wr-pubcard__meta -->
                <div class="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    class="inline-flex h-[22px] items-center rounded-tag bg-brand-soft px-[11px] text-[13.5px] font-medium tracking-[0.02em] text-ink"
                  >
                    {{ store.draft.cat }}
                  </span>
                  <span
                    v-for="tag in store.draft.tags"
                    :key="tag"
                    class="inline-flex h-[22px] items-center rounded-tag border border-line bg-surface-2 px-[11px] text-[13.5px] tracking-[0.02em] text-ink-2"
                  >
                    # {{ tag }}
                  </span>
                  <span
                    v-if="store.draft.priv"
                    class="inline-flex h-[22px] items-center rounded-tag border border-line bg-surface-2 px-[11px] text-[13.5px] tracking-[0.02em] text-ink-2"
                  >
                    仅自己可见
                  </span>
                </div>
              </div>
            </div>

            <!-- 007: .wr-modal__acts -->
            <div class="mt-[18px] flex gap-2">
              <button
                type="button"
                class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-ctl border border-line-2 bg-surface px-4 text-[15px] font-medium whitespace-nowrap text-ink-2 transition-colors duration-180 hover:border-ink-4 hover:text-ink active:scale-[0.975]"
                @click="close"
              >
                再改改
              </button>
              <button
                ref="goBtn"
                type="button"
                class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-ctl bg-ink px-4 text-[15px] font-medium whitespace-nowrap text-on-solid transition-colors duration-180 hover:bg-brand-ink active:scale-[0.975]"
                @click="startPublish"
              >
                确认发布
              </button>
            </div>
          </div>

          <!-- 007: .wr-busy#wrPubBusy —— 发布中 -->
          <div
            v-else-if="step === 'busy'"
            class="flex flex-col items-center gap-3.5 pt-[34px] pb-[26px]"
          >
            <div class="h-[3px] w-full overflow-hidden rounded-tag bg-line">
              <div
                class="h-full rounded-tag bg-ink transition-[width] duration-300 ease-soft"
                :style="{ width: progress + '%' }"
              ></div>
            </div>
            <p class="text-[13.5px] text-ink-3">{{ stepText }}</p>
          </div>

          <!-- 007: .wr-done#wrPubDone —— 完成 -->
          <div v-else class="flex flex-col items-center gap-3 pt-[22px] pb-2 text-center">
            <span class="grid size-11 place-items-center rounded-full bg-ink text-on-solid">
              <svg class="i size-5" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12.6l4.4 4.4L19 7.4" />
              </svg>
            </span>
            <b class="text-[17px] font-bold">已经发布</b>
            <p class="max-w-[32ch] text-[13.5px] leading-[1.7] text-ink-3">{{ doneText }}</p>

            <div class="mt-[18px] flex w-full gap-2">
              <button
                type="button"
                class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-ctl border border-line-2 bg-surface px-4 text-[15px] font-medium whitespace-nowrap text-ink-2 transition-colors duration-180 hover:border-ink-4 hover:text-ink active:scale-[0.975]"
                @click="again"
              >
                再写一篇
              </button>
              <!-- 007: #wrPubView（设计稿指向 post.html?id=…，这里走路由 /post/:id） -->
              <RouterLink
                :to="'/post/' + (published?.id ?? '')"
                class="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-ctl bg-ink px-4 text-[15px] font-medium whitespace-nowrap text-on-solid transition-colors duration-180 hover:bg-brand-ink active:scale-[0.975]"
                @click="close"
              >
                查看文章
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
