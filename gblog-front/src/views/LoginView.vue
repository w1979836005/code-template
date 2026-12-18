<script setup lang="ts">
/**
 * 登录页（007: login.html）
 * 007 里所有「登录」入口都是开登录 / 注册弹窗（script.js 第 15 段），
 * 弹窗挂在 App.vue 上，这里只负责进页面时打开它；关掉就回首页，不留在空页面上
 */
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

onMounted(() => auth.open('login'))

watch(
  () => auth.isOpen,
  (isOpen) => {
    if (!isOpen) router.replace('/')
  },
)
</script>

<template>
  <div id="loginView"></div>
</template>
