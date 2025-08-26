<!-- src/App.vue -->
<template>
  <div class="app-container">

    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 动态内容区域 -->
      <div class="content-area">
        <Header />
        <router-view />
      </div>

      <!-- 底部标签栏 -->
      <BottomTab :active="activeTab" @tab-change="handleTabChange" />
    </main>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BottomTab from './components/BottomTab.vue'
import Header from './components/Header.vue'
// 使用路由
const route = useRoute()
const router = useRouter()

// 根据当前路径设置底部标签激活项
const activeTab = ref('home')

// 监听路由变化，更新底部标签的高亮状态
watch(
  () => route.path,
  (path) => {
    if (path === '/login') {
      activeTab.value = 'home'
    } else if (path === '/ai-sales-assistant') {
      activeTab.value = 'ai-assistant'
    } else if (path === '/work-todo') {
      activeTab.value = 'todo'
    } else if (path === '/customer-profile') {
      activeTab.value = 'customer-profile'
    }
  },
  { immediate: true }
)

// 处理标签切换：路由跳转
const handleTabChange = (tabName) => {
  const routes = {
    home: '/login',
    'ai-assistant': '/ai-sales-assistant',
    todo: '/work-todo',
    'customer-profile': '/customer-profile'
  }

  const targetPath = routes[tabName]
  if (targetPath && route.path !== targetPath) {
    router.push(targetPath)
  }
}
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
  overflow-x: hidden;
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