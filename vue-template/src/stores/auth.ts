import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * 登录态 + 登录/注册弹窗开关
 * 007 参考：script.js 第 15 段（KEY = 'gblog-user'，{ name, account }）
 * 页头头像、手机抽屉、登录弹窗、写作台都读同一份状态
 */

export interface AuthUser {
  /** 昵称：显示在文章署名与页头，留空则用账号名 */
  name: string
  /** 账号 */
  account: string
}

/** 弹窗模式：登录 / 注册（007 的两个 tab） */
export type AuthMode = 'login' | 'signup'

/** 与 007 同一把 key，方便沿用设计稿里的演示数据 */
export const AUTH_STORAGE_KEY = 'gblog-user'

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const account = (parsed as { account?: unknown }).account
    if (typeof account !== 'string' || !account) return null
    const name = (parsed as { name?: unknown }).name
    return {
      name: typeof name === 'string' && name ? name : account,
      account,
    }
  } catch {
    /* 隐私模式读不了 / 脏数据：当作未登录 */
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(readStoredUser())

  /** 弹窗是否打开 */
  const isOpen = ref(false)
  /** 当前 tab */
  const mode = ref<AuthMode>('login')

  const isLoggedIn = computed(() => !!user.value)

  /** 打开弹窗；传 mode 可直接切到「注册」 */
  function open(nextMode?: AuthMode) {
    if (nextMode) mode.value = nextMode
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  function setMode(next: AuthMode) {
    mode.value = next
  }

  /** 登录 / 注册成功后写登录态（007 写的是 localStorage 的 gblog-user） */
  function signIn(payload: { account: string; name?: string }) {
    const next: AuthUser = {
      name: payload.name?.trim() || payload.account,
      account: payload.account,
    }
    user.value = next
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* 隐私模式写不了 localStorage，登录态只留在内存里 */
    }
    return next
  }

  function signOut() {
    user.value = null
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch {
      /* 同上，忽略 */
    }
  }

  return { user, isOpen, mode, isLoggedIn, open, close, setMode, signIn, signOut }
})
