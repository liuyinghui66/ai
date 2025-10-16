<template>
  <header class="sales-header">
    <div class="header-title">销售助手</div>
    <div class="user-avatar" @click="goToUserInfo">
      <el-avatar :size="30" class="avatar-placeholder">
        <el-icon :size="20">
          <User />
        </el-icon>
      </el-avatar>
    </div>
  </header>
</template>

<script setup>
import { User } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const goToUserInfo = () => {
  router.push('/user-info')
}
</script>

<style scoped>
.sales-header {
  background: #4d5d8e;
  color: #fff;
  padding: 25px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}

.header-title {
  font-size: 16px;
  flex: 1;
  text-align: center;
  /* 文字居中 */
}

.user-avatar {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
}
</style>