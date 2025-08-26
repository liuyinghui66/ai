<!-- src/App.vue -->
<template>
  <div class="app-container">
    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 动态内容区域 -->
      <div class="content-area">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
</script>

<style scoped>
.app-container {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  width: 100%;
  max-width: 100%;
  background: linear-gradient(45deg, #f0f5ff 0%, #e6f7ff 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #333;
  position: relative;
  overflow-x: hidden;
}

.main-content {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
}

.content-area {
  flex: 1;
  padding-bottom: 80px;
  /* 为底部标签栏留出空间 */
  overflow-y: auto;
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .content-area {
    padding-bottom: 70px;
  }
}
</style>
