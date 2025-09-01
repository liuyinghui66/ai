<!-- src/components/UserInfo.vue -->
<template>
  <div class="user-info">
    <div class="user-avatar">
      <el-avatar :size="60" class="avatar-placeholder">
        <el-icon :size="30">
          <User />
        </el-icon>
      </el-avatar>
    </div>
    <div class="user-details">
      <h2 class="welcome-text">欢迎，{{ username }} ！</h2>
      <p class="welcome-message">祝您身体健康，万事顺遂</p>
      <button class="my-button" @click="handleLogout">退出登录</button>
    </div>
  </div>
</template>

<script setup>
import { User } from '@element-plus/icons-vue';
import { ref, onMounted } from 'vue';

const username = ref('');

onMounted(() => {
  // 从 localStorage 中获取用户名
  const storedUsername = localStorage.getItem('username');
  if (storedUsername) {
    username.value = storedUsername;
  }
});
import { useRouter } from 'vue-router';

const router = useRouter();
const isLoggedIn = ref(false);

onMounted(() => {
  // 检测登录状态
  isLoggedIn.value = localStorage.getItem('token') !== null;
});

const handleLogout = () => {

  localStorage.removeItem('token');
  localStorage.removeItem('username');
  localStorage.removeItem('roles');
  // 跳转到登录页
  router.push('/login');
};
</script>

<style scoped>
.user-info {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 15px;
  margin: 15px 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.my-button {
  margin: -20px -5px;
  background: #e48a83;
  color: #fff;
  border: none;
  border-radius: 15px;
  position: fixed;
  top: 100%;
  left: 100%;
  height: 45%;
  width: 20%;
  font-size: 14px;
  transform: translateX(-100%) translateY(-100%);
}


.user-avatar {
  margin-right: 15px;
}

.avatar-placeholder {
  background: linear-gradient(135deg, #95a7f7, #a274cf);
  color: white;
}

.user-details {
  flex: 1;
  overflow: hidden;
}

.welcome-container {
  display: flex;
  align-items: center;
}

.user-details {
  margin-left: 10px;
}

.welcome-text {
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0 0 5px 0;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.welcome-message {
  font-size: 0.9rem;
  opacity: 0.7;
  margin: 0;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .user-info {
    margin: 10px 15px;
    /* 调整移动端边距 */
    padding: 12px;
  }

  .user-avatar :deep(.el-avatar) {
    width: 50px !important;
    height: 50px !important;
  }

  .welcome-text {
    font-size: 1.2rem;
  }

  .welcome-message {
    font-size: 0.8rem;
  }
}
</style>
