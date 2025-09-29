<template>
  <div class="function-entries-container">
    <!-- 单个功能入口：循环生成 -->
    <div v-for="(entry, index) in entries" :key="index" class="function-entry" @click="navigateTo(entry.module)">
      <el-icon :size="24" class="entry-icon">
        <component :is="entry.icon" />
      </el-icon>
      <div class="entry-text">{{ entry.text }}</div>
    </div>
  </div>
</template>

<script setup>
import { MagicStick, Calendar, User, DocumentCopy } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 功能入口配置：与路由映射一一对应
const entries = [
  {
    module: 'ai-assistant',
    text: '虚拟医生',
    icon: MagicStick
  },
  {
    module: 'meeting',
    text: '会议安排',
    icon: DocumentCopy
  },
  {
    module: 'todo',
    text: '会议问询',
    icon: Calendar
  },
  {
    module: 'customer-profile',
    text: '客户画像',
    icon: User
  }
]

const navigateTo = (module) => {
  const routesMap = {
    'ai-assistant': '/ai-sales-assistant',
    'todo': '/work-todo',
    'customer-profile': '/customer-profile',
    'meeting': '/meeting-detail'
  }
  const path = routesMap[module]
  if (path) {
    router.push(path)
  }
}
</script>

<style scoped>
.function-entries-container {
  display: flex;
  flex-wrap: wrap; /* Allow items to wrap */
  justify-content: center;
  gap: 20px; /* Adjusted gap for better spacing */
  padding: 20px 0;
  background-color: #fff;
  border-radius: 14px;
  margin: 10px;
}

.function-entry {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 23%; 
  min-width: 70px; 
}

.function-entry:hover {
  transform: translateY(-4px);
}

.entry-icon {
  color: #4d5d8e;
  background-color: rgba(64, 158, 255, 0.1);
  padding: 8px;
  border-radius: 8px;
  margin-bottom: 8px;
  width: 38px;
  height: 38px; 
}

.entry-text {
  font-size: 12px;
  font-weight: 500;
  color: #666;
}


@media (max-width: 480px) {
  .function-entry {
    width: 10%;
  }
}
</style>