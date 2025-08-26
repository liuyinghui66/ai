<!-- src/views/HomePage.vue -->
<template>
  <div class="app-container">
    <main class="main-content">
      <Header />
      <UserInfo />
      <LoginCard />
      <BottomTab />
    </main>
  </div>
</template>

<script setup>
import BottomTab from '../components/BottomTab.vue'
import LoginCard from '../components/LoginCard.vue'
import Header from '../components/Header.vue'
import UserInfo from '../components/UserInfo.vue' // 引入 UserInfo 组件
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
</style>
