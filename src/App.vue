<<<<<<< HEAD
<!-- src/App.vue -->
<template>
  <div class="app-container">
=======
<<<<<<< HEAD
<!-- src/App.vue -->
<template>
  <div class="app-container">

>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 动态内容区域 -->
      <div class="content-area">
<<<<<<< HEAD
        <router-view />
      </div>
=======
        <Header />
        <router-view />
      </div>

      <!-- 底部标签栏 -->
      <BottomTab :active="activeTab" @tab-change="handleTabChange" />
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
    </main>
  </div>
</template>

<script setup>
<<<<<<< HEAD

=======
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
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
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

<<<<<<< HEAD
=======

>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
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
<<<<<<< HEAD
</style>
=======
</style>
=======
<script setup>
import HelloWorld from './components/HelloWorld.vue'
</script>

<template>
  <div>
    <a href="https://vite.dev" target="_blank">
      <img src="/vite.svg" class="logo" alt="Vite logo" />
    </a>
    <a href="https://vuejs.org/" target="_blank">
      <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
    </a>
  </div>
  <HelloWorld msg="Vite + Vue" />
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
>>>>>>> befcfdd1bca6b4739c73ae7665d908e3d67bca8d
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
