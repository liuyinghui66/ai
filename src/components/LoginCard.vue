<!-- src/components/LoginCard.vue -->
<template>
  <div class="login-card">
    <!-- 功能选择标题 -->
    <div class="function-title">
      <h2>欢迎使用医药销售助手</h2>
      <p class="subtitle">请选择您需要的功能</p>
    </div>

    <!-- 功能模块 -->
    <div class="function-modules">
      <!-- AI销售助手模块 -->
      <div class="module-item" @click="navigateTo('ai-assistant')">
        <div class="module-icon">
          <el-icon>
            <MagicStick />
          </el-icon>
        </div>
        <div class="module-content">
          <h3>AI销售助手</h3>
          <p class="module-desc">智能推荐药品，提供专业话术</p>
        </div>
        <div class="module-arrow">
          <el-icon>
            <ArrowRight />
          </el-icon>
        </div>
      </div>

      <!-- 工作待办模块 -->
      <div class="module-item" @click="navigateTo('todo')">
        <div class="module-icon">
          <el-icon>
            <Calendar />
          </el-icon>
        </div>
        <div class="module-content">
          <h3>工作待办</h3>
          <p class="module-desc">管理任务，设置提醒</p>
        </div>
        <div class="module-arrow">
          <el-icon>
            <ArrowRight />
          </el-icon>
        </div>
      </div>

      <!-- 客户画像模块 -->
      <div class="module-item" @click="navigateTo('customer-profile')">
        <div class="module-icon">
          <el-icon>
            <User />
          </el-icon>
        </div>
        <div class="module-content">
          <h3>客户画像</h3>
          <p class="module-desc">了解客户，制定销售策略</p>
        </div>
        <div class="module-arrow">
          <el-icon>
            <ArrowRight />
          </el-icon>
        </div>
      </div>

      <!-- 拜访安排模块 -->
      <div class="module-item" @click="navigateTo('visit-arrangement')">
        <div class="module-icon">
          <el-icon>
            <Location />
          </el-icon>
        </div>
        <div class="module-content">
          <h3>拜访安排</h3>
          <p class="module-desc">计划、报告和资料搜索</p>
        </div>
        <div class="module-arrow">
          <el-icon>
            <ArrowRight />
          </el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { MagicStick, Calendar, User, Location, ArrowRight } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 定义跳转逻辑
const navigateTo = (module) => {
  const routes = {
    'ai-assistant': '/ai-sales-assistant',
    todo: '/work-todo',
    'customer-profile': '/customer-profile',
    'visit-arrangement': '/visit-arrangement'
  }

  const path = routes[module]
  if (path) {
    router.push(path)
  }
}
</script>

<style scoped>
.login-card {
  background: linear-gradient(135deg, #95a7f7 20%, #a274cf 80%);
  border-radius: 20px;
  color: white;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  max-width: 800px;
  padding: 20px;
  animation: fadeInUp 0.8s ease-out;
  margin: 0 20px 20px; /* 添加左右和底部边距 */
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.function-title {
  text-align: center;
  margin-bottom: 25px;
}

.function-title h2 {
  font-size: 1.6rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 1rem;
  opacity: 0.9;
  margin: 0;
}

.function-modules {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.module-item {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.module-item:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateX(5px);
}

.module-icon {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.module-item:hover .module-icon {
  background: #ffd700;
  transform: scale(1.1);
}

.module-content {
  flex: 1;
  margin: 0 15px;
  overflow: hidden;
}

.module-content h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.module-desc {
  font-size: 0.9rem;
  opacity: 0.85;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.module-arrow {
  font-size: 18px;
  opacity: 0.7;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.module-item:hover .module-arrow {
  transform: translateX(3px);
  opacity: 1;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-card {
    padding: 15px;
    border-radius: 15px;
    margin: 0 15px 15px; /* 调整移动端边距 */
  }

  .function-title h2 {
    font-size: 1.4rem;
  }

  .subtitle {
    font-size: 0.9rem;
  }

  .module-item {
    padding: 12px;
  }

  .module-icon {
    width: 45px;
    height: 45px;
    font-size: 20px;
  }

  .module-content h3 {
    font-size: 1rem;
  }

  .module-desc {
    font-size: 0.85rem;
  }
}

@media (min-width: 768px) {
  .function-title h2 {
    font-size: 1.8rem;
  }

  .function-modules {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .module-item {
    margin: 0;
  }

  .module-content h3 {
    font-size: 1.1rem;
  }
}
</style>
