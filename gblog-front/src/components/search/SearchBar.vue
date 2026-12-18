<script setup lang="ts">
/**
 * 搜索页大搜索框
 * 007 参考：search.html 的 form.searchbig（放大镜 + 输入框 + 右侧「/」快捷键提示）
 * 与页头的小搜索框（.search--mini）区分：这里回车就发一次搜索，emit('search', keyword)
 * 尺寸：007 第 25 节补偿后高度是 50px；≤900 收成 46px
 */
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{ modelValue?: string }>(), { modelValue: '' })

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [keyword: string]
}>()

const keyword = ref(props.modelValue)

watch(
  () => props.modelValue,
  (value) => {
    keyword.value = value
  },
)

function onSubmit() {
  const value = keyword.value.trim()
  emit('update:modelValue', keyword.value)
  if (!value) return
  emit('search', value)
}
</script>

<template>
  <form
    class="flex h-[50px] items-center gap-2.5 rounded-ctl border border-line bg-surface-2 px-[18px] transition-[background-color,border-color] duration-[180ms] ease-soft focus-within:border-line-2 focus-within:bg-surface max-[900px]:h-[46px]"
    role="search"
    @submit.prevent="onSubmit"
  >
    <svg class="i size-[18px] flex-none text-ink-3" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.6" />
      <path d="M20.2 20.2l-4.4-4.4" />
    </svg>

    <input
      v-model="keyword"
      type="search"
      name="q"
      placeholder="搜索文章、分类、标签、页面…"
      aria-label="搜索关键词"
      class="min-w-0 flex-1 border-0 bg-transparent text-[16.5px] text-ink outline-0 placeholder:text-ink-4"
    />

    <!-- 007: .searchbig kbd —— 快捷键提示 -->
    <kbd
      class="flex-none rounded-[5px] border border-line-2 bg-surface px-1.5 py-0.5 text-[13px] text-ink-4"
    >
      /
    </kbd>
  </form>
</template>
