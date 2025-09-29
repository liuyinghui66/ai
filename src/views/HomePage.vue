<!-- src/views/HomePage.vue -->
<template>
  <div class="app-container">
    <main class="main-content">
      <Header />
      <FunctionEntries />
      <ThisWeekTasks />
      <KPIStats />
      <DocDelivery />
      <BottomTab />
    </main>
  </div>
</template>

<script setup>
import BottomTab from '../components/BottomTab.vue'
import FunctionEntries from '../components/FunctionEntries.vue'
import Header from '../components/Header.vue'
import ThisWeekTasks from '../components/ThisWeekTasks.vue'
import KPIStats from '../components/KPIStats.vue'
import DocDelivery from '../components/DocDelivery.vue'
</script>

<style scoped>
.app-container {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  width: 100%;
  background-color: rgba(245, 245, 245, 0.3);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #333;
  position: relative;
  overflow-x: hidden;
  padding-bottom: 10px; 
}

.main-content {
  display: flex;
  flex-direction: column;
  min-height: calc(100% - 70px);
  padding-bottom: 70px;
  margin-top: 100px;
  
}
</style>
