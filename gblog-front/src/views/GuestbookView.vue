<script setup lang="ts">
// 留言板页（007: guestbook.html）：留言表单 + 留言列表（含 .gbhead 数量行）
import GuestbookForm from '@/components/guestbook/GuestbookForm.vue'
import GuestbookList from '@/components/guestbook/GuestbookList.vue'
</script>

<template>
  <div id="guestbookView">
    <main class="wrap layout--narrow layout--feed">
      <GuestbookForm />
      <GuestbookList />
    </main>
  </div>
</template>
