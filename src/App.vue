<!-- src/App.vue -->
<template>
  <div :class="['app-container', { 'login-page': isLoginPage }]">
    <main class="main-content" v-if="!isLoginPage">
      <!-- 动态内容区域 -->
      <div class="content-area">

        <router-view />
      </div>

      <!-- 底部标签栏：无需传参，无需监听 -->
      <BottomTab />
    </main>
    <router-view v-else />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomTab from './components/BottomTab.vue'

const route = useRoute()
const isLoginPage = computed(() => route.path === '/login')
</script>

<style scoped>
.app-container {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  max-width: 800px;
  background: linear-gradient(45deg, #f0f5ff 0%, #e6f7ff 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #333;
  position: relative;
  overflow: hidden;
}

.login-page {
  /* 登录页面的特殊样式 */
  background: none;
  max-width: none;
}

.main-content {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content-area {
  flex: 1;
  padding-bottom: 80px;
  /* 为底部标签栏留出空间 */
  overflow-y: auto;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .content-area {
    padding-bottom: 70px;
  }
}
</style>