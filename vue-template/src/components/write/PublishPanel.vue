<script setup lang="ts">
/**
 * 写作台「发布设置」面板
 * 007 参考：write.html 的 section.card.wr-panel[aria-label="发布设置"]（标题 / 分类 / 标签 / 摘要 / 封面 / 仅自己可见 / 发布）
 * 交互照 write.js：输入即 markDirty（自动保存），标签回车添加（最多 5 个，Backspace 空输入框删最后一个），
 * 封面六选一（cv-a..cv-f，配色在 main.css 的 .cover-a..cover-f），发布前由 store.requestPublish 校验标题与正文
 * 假数据：分类沿用 007 的五个；草稿内容存在 localStorage gblog-drafts，等接上草稿接口后换成接口数据
 */
import { ref, watch } from 'vue'
import { COVER_NAMES, WRITE_CATEGORIES, useWriteStore, type CoverName } from '@/stores/write'

const store = useWriteStore()
const tagInput = ref('')
const titleEl = ref<HTMLInputElement | null>(null)

/** 007: validate 里给标题加 .is-bad 并 focus()，这里补上聚焦 */
watch(
  () => store.titleBad,
  (bad) => {
    if (bad) titleEl.value?.focus()
  },
)

/** 007 用 cv-a..cv-f，main.css 的六个配色类叫 cover-a..cover-f */
function coverClass(name: string): string {
  return 'cover-' + name.slice(3)
}

function onTitleInput(event: Event): void {
  store.draft.title = (event.target as HTMLInputElement).value
  store.clearTitleBad()
  store.markDirty()
}

function onCatChange(event: Event): void {
  store.draft.cat = (event.target as HTMLSelectElement).value
  store.markDirty()
}

function onSummaryInput(event: Event): void {
  store.draft.summary = (event.target as HTMLTextAreaElement).value
  store.markDirty()
}

function onPrivChange(event: Event): void {
  store.draft.priv = (event.target as HTMLInputElement).checked
  store.markDirty()
}

function onTagKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
    event.preventDefault()
    store.addTag(tagInput.value)
    tagInput.value = ''
  } else if (event.key === 'Backspace' && !tagInput.value && store.draft.tags.length) {
    store.removeTag(store.draft.tags.length - 1)
  }
}

function onTagBlur(): void {
  if (tagInput.value.trim()) {
    store.addTag(tagInput.value)
    tagInput.value = ''
  }
}

function pickCover(name: CoverName): void {
  store.setCover(name)
}

/** 封面按钮的读屏名：封面 A .. 封面 F */
function coverLabel(name: string): string {
  const i = (COVER_NAMES as readonly string[]).indexOf(name)
  return '封面 ' + String.fromCharCode(65 + (i < 0 ? 0 : i))
}
</script>

<template>
  <!-- 007: section.card.wr-panel[aria-label="发布设置"] -->
  <section
    class="flex flex-col gap-[13px] rounded-card border border-line bg-surface px-4 pt-4 pb-[18px]"
    aria-label="发布设置"
  >
    <!-- 007: .wr-panel__head -->
    <div class="flex items-baseline gap-2">
      <h3 class="text-[14.5px] font-semibold tracking-[0.01em]">发布设置</h3>
    </div>

    <!-- 007: .wr-field —— 标题（#wrTitle） -->
    <label class="flex flex-col gap-1.5 text-[13px] text-ink-3">
      <span class="text-[13px] text-ink-3">标题</span>
      <input
        ref="titleEl"
        type="text"
        maxlength="80"
        placeholder="给文章起个标题"
        autocomplete="off"
        class="h-[38px] w-full rounded-inner border bg-surface px-[11px] text-[14px] leading-[1.6] text-ink outline-0 transition-[border-color,box-shadow] duration-160 placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
        :class="store.titleBad ? 'border-ink-3' : 'border-line-2'"
        :value="store.draft.title"
        @input="onTitleInput"
      />
    </label>

    <!-- 007: .wr-field —— 分类（#wrCat） -->
    <label class="flex flex-col gap-1.5 text-[13px] text-ink-3">
      <span class="text-[13px] text-ink-3">分类</span>
      <select
        class="h-[38px] w-full rounded-inner border border-line-2 bg-surface px-[11px] text-[14px] leading-[1.6] text-ink outline-0 transition-[border-color,box-shadow] duration-160 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
        :value="store.draft.cat"
        @change="onCatChange"
      >
        <option v-for="cat in WRITE_CATEGORIES" :key="cat" :value="cat">{{ cat }}</option>
      </select>
    </label>

    <!-- 007: .wr-field —— 标签（#wrTagInput） -->
    <label class="flex flex-col gap-1.5 text-[13px] text-ink-3">
      <span class="text-[13px] text-ink-3">标签（回车添加，最多 5 个）</span>
      <input
        v-model="tagInput"
        type="text"
        maxlength="16"
        placeholder="CSS、排版、设计系统…"
        autocomplete="off"
        class="h-[38px] w-full rounded-inner border border-line-2 bg-surface px-[11px] text-[14px] leading-[1.6] text-ink outline-0 transition-[border-color,box-shadow] duration-160 placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
        @keydown="onTagKeydown"
        @blur="onTagBlur"
      />
    </label>

    <!-- 007: .wr-tags —— 标签胶囊（空的时候整块不占位） -->
    <div v-if="store.draft.tags.length" class="flex flex-wrap gap-1.5">
      <span
        v-for="(tag, i) in store.draft.tags"
        :key="tag"
        class="inline-flex h-[26px] items-center gap-1 rounded-tag bg-brand-soft pr-[5px] pl-[11px] text-[13px] text-ink"
      >
        {{ tag }}
        <button
          type="button"
          class="grid size-[18px] place-items-center rounded-tag text-[13px] leading-none text-ink-3 transition-colors duration-160 hover:bg-hover hover:text-ink"
          :aria-label="'移除标签 ' + tag"
          @click="store.removeTag(i)"
        >
          ×
        </button>
      </span>
    </div>

    <!-- 007: .wr-field —— 摘要（#wrSummary） -->
    <label class="flex flex-col gap-1.5 text-[13px] text-ink-3">
      <span class="text-[13px] text-ink-3">摘要</span>
      <textarea
        rows="3"
        placeholder="一两句话说明这篇写了什么。留空会自动截取正文开头。"
        class="min-h-[72px] w-full resize-y rounded-inner border border-line-2 bg-surface px-[11px] py-[9px] text-[14px] leading-[1.6] text-ink outline-0 transition-[border-color,box-shadow] duration-160 placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
        :value="store.draft.summary"
        @input="onSummaryInput"
      ></textarea>
    </label>

    <!-- 007: .wr-field —— 封面（.wr-covers#wrCovers） -->
    <div class="flex flex-col gap-1.5">
      <span class="text-[13px] text-ink-3">封面</span>
      <div class="grid grid-cols-6 gap-1.5" role="group" aria-label="封面配色">
        <button
          v-for="name in COVER_NAMES"
          :key="name"
          type="button"
          class="cover-art h-[34px] overflow-hidden rounded-ctl border transition-[border-color,transform] duration-160 hover:-translate-y-px"
          :class="[
            coverClass(name),
            store.draft.cover === name
              ? 'border-ink shadow-[0_0_0_2px_var(--color-ring)]'
              : 'border-line hover:border-line-2',
          ]"
          :aria-pressed="store.draft.cover === name"
          :aria-label="coverLabel(name)"
          @click="pickCover(name)"
        ></button>
      </div>
    </div>

    <!-- 007: .wr-check —— 仅自己可见（#wrPrivate） -->
    <label class="flex cursor-pointer items-center gap-2 text-[13.5px] text-ink-2">
      <input
        type="checkbox"
        class="size-[15px] accent-ink"
        :checked="store.draft.priv"
        @change="onPrivChange"
      />
      <span>仅自己可见</span>
    </label>

    <!-- 007: .btn.btn--dark.wr-publish（整块宽、高 40） -->
    <button
      type="button"
      class="mt-1 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-ctl bg-ink px-4 text-[15px] font-medium whitespace-nowrap text-on-solid transition-colors duration-180 hover:bg-brand-ink active:scale-[0.975]"
      @click="store.requestPublish()"
    >
      发布
    </button>
  </section>
</template>
