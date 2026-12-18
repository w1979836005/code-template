<script lang="ts" setup>
/**
 * 全局挂一份登录 / 注册弹窗
 * 007 里弹窗也是 append 到 body 上的单例：页头、抽屉、页脚、写作台门禁都只负责打开它
 * 组件内部 Teleport 到 body，所以放在这里不影响页面布局
 */
import LoginForm from '@/components/login/LoginForm.vue'
</script>

<template>
  <div id="app">
    <router-view />
    <LoginForm />
  </div>
</template>
