<script setup lang="ts">
/**
 * 登录 / 注册弹窗
 * 007 参考：style.css 第 35 节 .amodal + script.js 第 15 段（KEY = gblog-user / admin · 123456）
 * 结构：关闭按钮 + logo + 登录/注册分段 + 说明 + 表单（注册多一个昵称）+ 错误提示 + 演示账号提示
 * 登录后同一张面板换成账号卡：头像 / 昵称 / @账号 + 写文章 + 退出登录
 * emit('submit', { mode, userAccount, userPassword, userNickname })：
 *   目前由组件自己走演示登录态（localStorage），接真实接口时在外面监听 submit 即可
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAuthStore, type AuthMode } from '@/stores/auth'

const DEMO_ACCOUNT = 'admin'
const DEMO_PASS = '123456'

/** 演示用延迟（007: 520ms 写入登录态，900ms 后收起弹窗） */
const SIGN_DELAY = 520
const CLOSE_DELAY = 900
let signTimer: number | undefined
let closeTimer: number | undefined

const emit = defineEmits<{
  submit: [
    payload: {
      mode: AuthMode
      userAccount: string
      userPassword: string
      userNickname: string
    },
  ]
}>()

const auth = useAuthStore()

const tabs: { mode: AuthMode; label: string }[] = [
  { mode: 'login', label: '登录' },
  { mode: 'signup', label: '注册' },
]

const name = ref('')
const account = ref('')
const password = ref('')
const error = ref('')
const badField = ref<'account' | 'password' | ''>('')
const busy = ref(false)

const nameInput = ref<HTMLInputElement | null>(null)
const accountInput = ref<HTMLInputElement | null>(null)
const passwordInput = ref<HTMLInputElement | null>(null)

const submitLabel = computed(() => {
  if (busy.value) return auth.mode === 'signup' ? '创建中…' : '登录中…'
  return auth.mode === 'signup' ? '创建账号' : '登录'
})

const avatarText = computed(() => (auth.user?.name || auth.user?.account || '?').slice(0, 1))

/* 007: setMode —— 切 tab 时清掉上一条错误 */
function setMode(next: AuthMode) {
  if (auth.mode === next) return
  auth.setMode(next)
  error.value = ''
  badField.value = ''
}

function hideError() {
  error.value = ''
  badField.value = ''
}

function fail(field: 'account' | 'password', message: string) {
  error.value = message
  badField.value = field
  const input = field === 'account' ? accountInput.value : passwordInput.value
  input?.focus()
}

function onSubmit() {
  hideError()
  if (busy.value) return

  const accountValue = account.value.trim()
  const passValue = password.value

  if (!accountValue) return fail('account', '先填账号，演示账号是 admin。')
  if (!passValue) return fail('password', '再填密码，演示密码是 123456。')
  if (accountValue.toLowerCase() !== DEMO_ACCOUNT || passValue !== DEMO_PASS) {
    return fail('password', '账号或密码不对。演示账号 admin / 123456。')
  }

  emit('submit', {
    mode: auth.mode,
    userAccount: accountValue,
    userPassword: passValue,
    userNickname: name.value.trim(),
  })

  busy.value = true
  signTimer = window.setTimeout(() => {
    signTimer = undefined
    auth.signIn({ account: accountValue, name: name.value.trim() || accountValue })
    busy.value = false
    /* 007：登录成功先给一眼账号卡，再自动收起弹窗 */
    closeTimer = window.setTimeout(() => {
      closeTimer = undefined
      close()
    }, CLOSE_DELAY)
  }, SIGN_DELAY)
}

function clearTimers() {
  if (signTimer !== undefined) window.clearTimeout(signTimer)
  if (closeTimer !== undefined) window.clearTimeout(closeTimer)
  signTimer = undefined
  closeTimer = undefined
}

function close() {
  clearTimers()
  auth.close()
}

function logout() {
  clearTimers()
  auth.signOut()
  auth.close()
}

/* ---- 打开时：未登录 -> 回到表单并聚焦账号；已登录 -> 聚焦账号卡上的主操作 ---- */
function focusFirst() {
  nextTick(() => {
    if (auth.user) {
      document.getElementById('loginPrimaryAction')?.focus()
      return
    }
    const input =
      auth.mode === 'signup' ? (nameInput.value ?? accountInput.value) : accountInput.value
    input?.focus()
  })
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && auth.isOpen) {
    event.preventDefault()
    close()
  }
}

watch(
  () => auth.isOpen,
  (isOpen) => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    if (!isOpen) {
      // 关闭后重置表单状态（登录态保留在 store 里）
      hideError()
      busy.value = false
      account.value = ''
      password.value = ''
      name.value = ''
      auth.setMode('login')
      return
    }
    focusFirst()
  },
)

onMounted(() => window.addEventListener('keydown', onKeydown))

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  clearTimers()
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="amodal">
      <div
        v-if="auth.isOpen"
        class="fixed inset-0 z-[210] flex items-center justify-center bg-scrim px-4 py-6 max-[560px]:px-3 max-[560px]:py-4"
        @mousedown.self="close"
      >
        <div
          id="loginFormPanel"
          class="amodal-panel relative w-[min(400px,100%)] rounded-[18px] border border-line-2 bg-surface px-[26px] pt-6 pb-[22px] shadow-pop max-[560px]:rounded-2xl max-[560px]:px-[18px] max-[560px]:pt-5 max-[560px]:pb-[18px]"
          role="dialog"
          aria-modal="true"
          aria-label="登录或注册 gblog"
        >
          <!-- 关闭 -->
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

          <!-- logo -->
          <RouterLink to="/" class="mb-[18px] inline-flex items-center gap-[7px]" @click="close">
            <svg class="logo-mark size-5 flex-none" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1.6l2.5 7.9 7.9 2.5-7.9 2.5L12 22.4l-2.5-7.9L1.6 12l7.9-2.5z" />
              <circle cx="12" cy="12" r="2.6" opacity=".9" />
            </svg>
            <span class="text-[16px] font-bold tracking-[-0.01em]">gblog</span>
          </RouterLink>

          <!-- 未登录：登录 / 注册表单 -->
          <template v-if="!auth.user">
            <div
              class="flex gap-[3px] rounded-ctl bg-bg p-[3px]"
              role="tablist"
              aria-label="登录或注册"
            >
              <button
                v-for="tab in tabs"
                :key="tab.mode"
                type="button"
                role="tab"
                :aria-selected="auth.mode === tab.mode"
                class="h-8 flex-1 rounded-ctl text-[14.5px] text-ink-2 transition-[background-color,color] duration-160 hover:text-ink aria-selected:bg-surface aria-selected:font-semibold aria-selected:text-ink aria-selected:shadow-card"
                @click="setMode(tab.mode)"
              >
                {{ tab.label }}
              </button>
            </div>

            <p class="mt-3.5 mb-4 text-[13.5px] leading-[1.65] text-ink-3">
              登录后可以收藏文章、进入写作台发布文章。留言不需要登录。
            </p>

            <form class="flex flex-col gap-3" novalidate @submit.prevent="onSubmit">
              <!-- 昵称：只有注册才有 -->
              <label v-if="auth.mode === 'signup'" class="flex flex-col gap-1.5">
                <span class="text-[13px] text-ink-3">昵称（显示在文章署名与页头）</span>
                <input
                  ref="nameInput"
                  v-model="name"
                  name="name"
                  type="text"
                  autocomplete="nickname"
                  placeholder="留空就用账号名"
                  aria-label="昵称"
                  class="h-[42px] rounded-inner border border-line-2 bg-surface px-3 text-[15px] text-ink outline-0 transition-[border-color,box-shadow] duration-160 placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
                  @input="hideError"
                />
              </label>

              <label class="flex flex-col gap-1.5">
                <span class="text-[13px] text-ink-3">账号</span>
                <input
                  ref="accountInput"
                  v-model="account"
                  name="account"
                  type="text"
                  autocomplete="username"
                  placeholder="admin"
                  aria-label="账号"
                  class="h-[42px] rounded-inner border border-line-2 bg-surface px-3 text-[15px] text-ink outline-0 transition-[border-color,box-shadow] duration-160 placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
                  :class="badField === 'account' ? 'border-ink-3' : ''"
                  @input="hideError"
                />
              </label>

              <label class="flex flex-col gap-1.5">
                <span class="text-[13px] text-ink-3">密码</span>
                <input
                  ref="passwordInput"
                  v-model="password"
                  name="password"
                  type="password"
                  :autocomplete="auth.mode === 'signup' ? 'new-password' : 'current-password'"
                  placeholder="123456"
                  aria-label="密码"
                  class="h-[42px] rounded-inner border border-line-2 bg-surface px-3 text-[15px] text-ink outline-0 transition-[border-color,box-shadow] duration-160 placeholder:text-ink-4 focus:border-ink-4 focus:shadow-[0_0_0_3px_var(--color-ring)]"
                  :class="badField === 'password' ? 'border-ink-3' : ''"
                  @input="hideError"
                />
              </label>

              <!-- 错误提示不靠颜色，靠语气与缩进（007: .amodal__err） -->
              <p
                v-if="error"
                class="border-l-2 border-ink-4 pl-[11px] text-[13px] leading-[1.6] text-ink-2"
                id="authErr"
              >
                {{ error }}
              </p>

              <button
                type="submit"
                class="mt-1 inline-flex h-[42px] items-center justify-center gap-1.5 rounded-ctl bg-ink px-4 text-[15px] font-medium whitespace-nowrap text-on-solid transition-colors duration-180 hover:bg-brand-ink active:scale-[0.975] disabled:opacity-70"
                :disabled="busy"
              >
                {{ submitLabel }}
              </button>
            </form>

            <p class="mt-3.5 text-center text-[12.5px] text-ink-4">演示账号 admin · 密码 123456</p>
          </template>

          <!-- 已登录：账号卡 -->
          <div v-else class="flex flex-col gap-3.5">
            <div class="flex items-center gap-3 pt-1">
              <span
                class="avatar-grad grid size-[46px] flex-none place-items-center rounded-full text-[17px] font-semibold"
              >
                {{ avatarText }}
              </span>
              <div class="min-w-0">
                <b class="block truncate text-[16px] font-semibold">{{ auth.user.name }}</b>
                <span class="text-[13.5px] text-ink-3">@{{ auth.user.account }}</span>
              </div>
            </div>

            <RouterLink
              id="loginPrimaryAction"
              to="/write"
              class="inline-flex h-[38px] w-full items-center justify-center rounded-ctl bg-ink text-[15px] font-medium text-on-solid transition-colors duration-180 hover:bg-brand-ink active:scale-[0.975]"
              @click="close"
            >
              写文章
            </RouterLink>
            <button
              type="button"
              class="h-[38px] w-full rounded-ctl border border-line-2 bg-surface text-[15px] font-medium text-ink-2 transition-colors duration-180 hover:border-ink-4 hover:text-ink active:scale-[0.975]"
              @click="logout"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 007: .amodal 遮罩淡入 + .amodal__panel 上移 10px 落位 */
.amodal-enter-active,
.amodal-leave-active {
  transition: opacity 0.18s var(--ease-soft);
}

.amodal-enter-from,
.amodal-leave-to {
  opacity: 0;
}

.amodal-enter-active .amodal-panel {
  transition: transform 0.2s var(--ease-soft);
}

.amodal-enter-from .amodal-panel {
  transform: translateY(10px);
}
</style>
