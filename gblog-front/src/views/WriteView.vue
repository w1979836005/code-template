<script setup lang="ts">
// 写作台页（007: write.html）：未登录显示门禁；登录后 编辑器（工具条 + 正文）+ 发布设置 + 草稿箱 + 发布弹窗
import WriteGate from '@/components/write/WriteGate.vue'
import WriteToolbar from '@/components/write/WriteToolbar.vue'
import WriteEditor from '@/components/write/WriteEditor.vue'
import PublishPanel from '@/components/write/PublishPanel.vue'
import DraftList from '@/components/write/DraftList.vue'
import PublishModal from '@/components/write/PublishModal.vue'
</script>

<template>
  <div id="writeView">
    <main class="wr">
      <WriteGate />
      <section class="wr-desk">
        <div class="wr-body">
          <div class="wr-grid">
            <div>
              <WriteToolbar />
              <WriteEditor />
            </div>
            <aside class="wr-side">
              <PublishPanel />
              <DraftList />
            </aside>
          </div>
        </div>
      </section>
      <PublishModal />
    </main>
  </div>
</template>
